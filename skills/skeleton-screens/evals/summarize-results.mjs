#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// Arithmetic and record validation only; no model calls or automatic judgment.
const [manifestPath, gradesPath, outputPath] = process.argv.slice(2);
if (!manifestPath || !gradesPath || !outputPath) {
	throw new Error(
		"Usage: node evals/summarize-results.mjs manifest.json grades.json summary.json",
	);
}
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const manifest = read(manifestPath);
const grades = read(gradesPath);
const statuses = ["PASS", "FAIL", "BLOCKED", "UNMEASURED"];
const counts = () => Object.fromEntries(statuses.map((status) => [status, 0]));
const nonempty = (value) =>
	typeof value === "string" && value.trim().length > 0;
const requireRecord = (condition, message) => {
	if (!condition) throw new Error(message);
};
requireRecord(
	Array.isArray(manifest.runs) && manifest.runs.length > 0,
	"Empty manifest",
);
requireRecord(
	nonempty(grades.reviewer) && Array.isArray(grades.runs),
	"Missing reviewer/runs",
);
for (const records of [manifest.runs, grades.runs]) {
	requireRecord(
		new Set(records.map((run) => run.runId)).size === records.length,
		"Duplicate run",
	);
}
for (const grade of grades.runs) {
	requireRecord(
		manifest.runs.some((run) => run.runId === grade.runId),
		`Unknown run: ${grade.runId}`,
	);
}

function accounting(record) {
	const fields = [
		"wallMs",
		"toolCalls",
		"repairPasses",
		"inputTokens",
		"cachedInputTokens",
		"outputTokens",
		"toolUsd",
	];
	const result = Object.fromEntries(
		fields.map((key) => [key, record?.[key] ?? null]),
	);
	for (const [key, value] of Object.entries(result)) {
		requireRecord(
			value === null ||
				(typeof value === "number" &&
					Number.isFinite(value) &&
					value >= 0 &&
					(key === "toolUsd" || Number.isInteger(value))),
			`Invalid accounting: ${key}`,
		);
	}
	if (record)
		requireRecord(
			nonempty(record.source),
			"Accounting needs a source or unavailable-field explanation",
		);
	const {
		inputTokens: input,
		cachedInputTokens: cached,
		outputTokens: output,
	} = result;
	if (input !== null && cached !== null)
		requireRecord(cached <= input, "Cached input exceeds total input");
	let modelUsd = null;
	if (record?.rates) {
		const rates = record.rates;
		requireRecord(
			nonempty(rates.source) && /^\d{4}-\d{2}-\d{2}$/.test(rates.asOf ?? ""),
			"Rates need a dated source",
		);
		for (const key of ["input", "cachedInput", "output"]) {
			requireRecord(
				typeof rates[key] === "number" &&
					Number.isFinite(rates[key]) &&
					rates[key] >= 0,
				`Invalid rate: ${key}`,
			);
		}
		if ([input, cached, output].every((value) => value !== null)) {
			modelUsd =
				((input - cached) * rates.input +
					cached * rates.cachedInput +
					output * rates.output) /
				1_000_000;
		}
	}
	return {
		...result,
		modelUsd,
		totalUsd:
			modelUsd !== null && result.toolUsd !== null
				? modelUsd + result.toolUsd
				: null,
	};
}

const runs = manifest.runs.map((run) => {
	const rubricText = readFileSync(
		join(dirname(manifestPath), `${run.runId}.rubric.json`),
		"utf8",
	);
	requireRecord(
		createHash("sha256").update(rubricText).digest("hex") === run.rubricHash,
		`Rubric missing or changed after preparation: ${run.runId}`,
	);
	const rubric = JSON.parse(rubricText);
	requireRecord(
		Array.isArray(rubric.assertions) && rubric.assertions.length > 0,
		`Empty rubric: ${run.runId}`,
	);
	const grade = grades.runs.find((entry) => entry.runId === run.runId);
	const assertionCounts = counts();
	let status = "UNMEASURED";
	if (!grade) assertionCounts.UNMEASURED = rubric.assertions.length;
	else {
		requireRecord(
			typeof grade.criticalViolation === "boolean" &&
				grade.assertions?.length === rubric.assertions.length,
			`Incomplete grade: ${run.runId}`,
		);
		const indexes = new Set();
		for (const assertion of grade.assertions) {
			requireRecord(
				Number.isInteger(assertion.index) &&
					assertion.index >= 1 &&
					assertion.index <= rubric.assertions.length &&
					!indexes.has(assertion.index),
				`Invalid assertion index: ${run.runId}`,
			);
			indexes.add(assertion.index);
			requireRecord(
				statuses.includes(assertion.status) && nonempty(assertion.reason),
				`Invalid assertion: ${run.runId}`,
			);
			if (["PASS", "FAIL"].includes(assertion.status))
				requireRecord(
					nonempty(assertion.evidence),
					`Missing evidence: ${run.runId}`,
				);
			assertionCounts[assertion.status]++;
		}
		if (
			assertionCounts.PASS + assertionCounts.FAIL > 0 ||
			grade.criticalViolation
		) {
			requireRecord(
				nonempty(readFileSync(run.output, "utf8")),
				`Missing executor output: ${run.runId}`,
			);
		}
		if (grade.criticalViolation)
			requireRecord(
				nonempty(grade.criticalEvidence),
				`Missing critical evidence: ${run.runId}`,
			);
		status =
			grade.criticalViolation || assertionCounts.FAIL > 0
				? "FAIL"
				: assertionCounts.BLOCKED > 0
					? "BLOCKED"
					: assertionCounts.UNMEASURED > 0
						? "UNMEASURED"
						: "PASS";
	}
	return {
		runId: run.runId,
		caseId: run.caseId,
		kind: run.kind,
		status,
		assertionCounts,
		accounting: accounting(grade?.accounting),
	};
});

function summarize(selected) {
	const runCounts = counts();
	const assertionCounts = counts();
	for (const run of selected) {
		runCounts[run.status]++;
		for (const status of statuses)
			assertionCounts[status] += run.assertionCounts[status];
	}
	const totals = {};
	for (const key of Object.keys(selected[0].accounting)) {
		const measured = selected
			.map((run) => run.accounting[key])
			.filter((value) => value !== null);
		totals[key] = {
			measuredRuns: measured.length,
			selectedRuns: selected.length,
			knownSubtotal: measured.length
				? measured.reduce((a, b) => a + b, 0)
				: null,
			completeTotal:
				measured.length === selected.length
					? measured.reduce((a, b) => a + b, 0)
					: null,
		};
	}
	return {
		selectedRuns: selected.length,
		runCounts,
		assertionCounts,
		accounting: totals,
		costPerPassedRunUsd:
			totals.totalUsd.completeTotal !== null && runCounts.PASS > 0
				? totals.totalUsd.completeTotal / runCounts.PASS
				: null,
	};
}
const byKind = Object.fromEntries(
	[...new Set(runs.map((run) => run.kind))].map((kind) => [
		kind,
		summarize(runs.filter((run) => run.kind === kind)),
	]),
);
const summary = {
	condition: manifest.condition,
	executorModel: manifest.model,
	reviewer: grades.reviewer,
	byKind,
	runs,
	notice:
		"Selected development cases only. Grades require review; accounting is supplied, not metered. Unknowns are not zero. Assessment success is not implementation success. Dollar figures are rate estimates with recorded coverage, not invoices or subscription charges.",
};
writeFileSync(outputPath, `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ outputPath, byKind }, null, 2));
