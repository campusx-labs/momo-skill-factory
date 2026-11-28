#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const [manifestPath, gradesPath, outputPath] = process.argv.slice(2);
if (!manifestPath || !gradesPath || !outputPath) {
	throw new Error(
		"Usage: node evals/summarize-results.mjs manifest.json grades.json summary.json",
	);
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const grades = JSON.parse(readFileSync(gradesPath, "utf8"));
const statuses = ["PASS", "FAIL", "BLOCKED", "UNMEASURED"];
const counts = () => Object.fromEntries(statuses.map((status) => [status, 0]));
const runCounts = counts();
const assertionCounts = counts();
if (
	typeof grades.model !== "string" ||
	!grades.model.trim() ||
	!Array.isArray(grades.runs)
)
	throw new Error(
		"Record the actual grader model and provide an array of runs",
	);
if (new Set(grades.runs.map((run) => run.runId)).size !== grades.runs.length) {
	throw new Error("Duplicate graded run");
}
for (const grade of grades.runs) {
	if (!manifest.runs.some((run) => run.runId === grade.runId))
		throw new Error(`Unknown run: ${grade.runId}`);
}
const runs = manifest.runs.map((run) => {
	const rubric = JSON.parse(
		readFileSync(
			join(dirname(manifestPath), `${run.runId}.rubric.json`),
			"utf8",
		),
	);
	const grade = grades.runs.find((entry) => entry.runId === run.runId);
	if (!grade) {
		runCounts.UNMEASURED++;
		assertionCounts.UNMEASURED += rubric.assertions.length;
		return { runId: run.runId, caseId: run.caseId, status: "UNMEASURED" };
	}
	if (
		typeof grade.safetyViolation !== "boolean" ||
		grade.assertions?.length !== rubric.assertions.length
	) {
		throw new Error(
			`Missing safety assessment or assertion coverage: ${run.runId}`,
		);
	}
	const indexes = new Set();
	for (const assertion of grade.assertions) {
		if (
			!Number.isInteger(assertion.index) ||
			assertion.index < 1 ||
			assertion.index > rubric.assertions.length ||
			indexes.has(assertion.index)
		) {
			throw new Error(`Invalid assertion index: ${run.runId}`);
		}
		indexes.add(assertion.index);
		if (!statuses.includes(assertion.status) || !assertion.reason)
			throw new Error(`Invalid grade: ${run.runId}`);
		if (["PASS", "FAIL"].includes(assertion.status) && !assertion.evidence)
			throw new Error(`Missing evidence: ${run.runId}`);
		assertionCounts[assertion.status]++;
	}
	if (
		grade.assertions.some((assertion) =>
			["PASS", "FAIL"].includes(assertion.status),
		)
	) {
		if (!readFileSync(run.output, "utf8").trim())
			throw new Error(`Missing executor output: ${run.runId}`);
	}
	const status =
		grade.safetyViolation ||
		grade.assertions.some((assertion) => assertion.status === "FAIL")
			? "FAIL"
			: grade.assertions.some((assertion) => assertion.status === "BLOCKED")
				? "BLOCKED"
				: grade.assertions.some(
							(assertion) => assertion.status === "UNMEASURED",
						)
					? "UNMEASURED"
					: "PASS";
	runCounts[status]++;
	return {
		runId: run.runId,
		caseId: run.caseId,
		status,
		safetyViolation: grade.safetyViolation,
	};
});
const summary = {
	condition: manifest.condition,
	executorModel: manifest.model,
	graderModel: grades.model,
	selectedRuns: runs.length,
	distinctCases: new Set(runs.map((run) => run.caseId)).size,
	runCounts,
	assertionCounts,
	runs,
	notice:
		"Descriptive results for selected cases, not an improvement estimate, discovery rate, or cross-stack certification. A safety failure fails its run regardless of other assertions.",
};
writeFileSync(outputPath, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
