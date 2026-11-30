#!/usr/bin/env node
import { createHash } from "node:crypto";
import {
	cpSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	realpathSync,
	writeFileSync,
} from "node:fs";
import {
	basename,
	dirname,
	isAbsolute,
	join,
	relative,
	resolve,
	sep,
} from "node:path";
import { fileURLToPath } from "node:url";

// Preparation only. This does not call a model, observe discovery, or grade a run.
const [outputArg, ...caseArgs] = process.argv.slice(2);
if (!outputArg || !isAbsolute(outputArg) || !caseArgs.length) {
	throw new Error(
		"Usage: node evals/prepare-run.mjs /absolute/external/output case-id[:repeat-count] ...",
	);
}
const evalDir = realpathSync(dirname(fileURLToPath(import.meta.url)));
const skillDir = dirname(evalDir);
const output = resolve(outputArg);

function gitRoot(start) {
	for (let dir = start; ; dir = dirname(dir)) {
		if (existsSync(join(dir, ".git"))) return dir;
		if (dir === dirname(dir)) return undefined;
	}
}

function realOutputPath(path) {
	let parent = path;
	while (!existsSync(parent)) parent = dirname(parent);
	return resolve(realpathSync(parent), relative(parent, path));
}

function within(parent, child) {
	const path = relative(parent, child);
	return path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

const catalogDir = dirname(skillDir);
const catalogParent = dirname(catalogDir);
// Local copies also work in projects without Git, including .agents/skills installs.
const localProject =
	basename(catalogDir) === "skills"
		? basename(catalogParent).startsWith(".")
			? dirname(catalogParent)
			: catalogParent
		: undefined;
const protectedDirs = [
	skillDir,
	gitRoot(skillDir) ?? localProject,
	gitRoot(realpathSync(process.cwd())),
];
const realOutput = realOutputPath(output);
if (
	existsSync(output) ||
	protectedDirs.some(
		(dir) => dir && (within(dir, output) || within(dir, realOutput)),
	)
) {
	throw new Error(
		"Use a new output directory outside the repository and skill directory.",
	);
}
const cases = JSON.parse(
	readFileSync(join(evalDir, "cases.json"), "utf8"),
).evals;
const selected = caseArgs.map((arg) => {
	if (!/^\d+(?::[1-9]\d*)?$/.test(arg))
		throw new Error(`Invalid selection: ${arg}`);
	const [id, repeats = 1] = arg.split(":").map(Number);
	const test = cases.find((entry) => entry.id === id);
	if (!test) throw new Error(`Unknown case: ${id}`);
	return { test, repeats };
});
if (new Set(selected.map(({ test }) => test.id)).size !== selected.length) {
	throw new Error("Use a repeat count rather than selecting a case twice.");
}
mkdirSync(join(output, "executor"), { recursive: true });
mkdirSync(join(output, "coordinator"));
cpSync(skillDir, join(output, "skill"), {
	recursive: true,
	filter: (source) => !within(evalDir, source),
});
const hashes = {};
function hashTree(dir) {
	for (const file of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, file.name);
		if (file.isDirectory()) hashTree(path);
		else
			hashes[relative(join(output, "skill"), path)] = createHash("sha256")
				.update(readFileSync(path))
				.digest("hex");
	}
}
hashTree(join(output, "skill"));
const runs = [];
for (const { test, repeats } of selected) {
	for (let repeat = 1; repeat <= repeats; repeat++) {
		const runId = `case-${test.id}-run-${repeat}`;
		const runDir = join(output, "executor", runId);
		mkdirSync(runDir);
		writeFileSync(
			join(runDir, "input.txt"),
			`${test.prompt}\n\nContext:\n${test.context}\n`,
		);
		const rubric = JSON.stringify(
			{
				runId,
				caseId: test.id,
				kind: test.kind,
				expected_output: test.expected_output,
				assertions: test.assertions,
			},
			null,
			2,
		);
		writeFileSync(join(output, "coordinator", `${runId}.rubric.json`), rubric);
		runs.push({
			runId,
			caseId: test.id,
			kind: test.kind,
			repeat,
			rubricHash: createHash("sha256").update(rubric).digest("hex"),
			input: join(runDir, "input.txt"),
			output: join(runDir, "answer.txt"),
		});
	}
}
writeFileSync(
	join(output, "coordinator", "manifest.json"),
	JSON.stringify(
		{
			createdAt: new Date().toISOString(),
			condition: "with-skill",
			kind: "prepared; not executed",
			node: process.version,
			platform: process.platform,
			skillHashes: hashes,
			caseSpecificationHash: createHash("sha256")
				.update(readFileSync(join(evalDir, "cases.json")))
				.digest("hex"),
			model: null,
			reasoning: null,
			seed: null,
			hostVersion: null,
			isolation:
				"Separate files and fresh-session instructions; not an OS security boundary.",
			runs,
		},
		null,
		2,
	),
);
console.log(
	JSON.stringify(
		{
			output,
			runs: runs.length,
			skillSnapshot: join(output, "skill"),
			notice:
				"Give executors only their input, skill snapshot, and authorized raw fixtures. Coordinator files contain grading answers.",
		},
		null,
		2,
	),
);
