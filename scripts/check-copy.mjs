#!/usr/bin/env node
// Fails when banned phrasing appears in site copy (en_us.json and the static
// meta strings). Rules live in scripts/copyRules.mjs; the rationale is in
// docs/copy-rules.md. Run with `yarn check:copy`.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COPY_TARGETS, RULES, collectCopyHits } from "./copyRules.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const targets = COPY_TARGETS.map(({ file, kind }) => ({
	file,
	kind,
	source: readFileSync(path.join(root, file), "utf8"),
}));

const hits = collectCopyHits(targets, RULES);

if (hits.length === 0) {
	console.log(`check:copy passed. No banned phrasing in ${targets.length} files.`);
	process.exit(0);
}

console.error(`check:copy failed. ${hits.length} banned phrase${hits.length === 1 ? "" : "s"} found:\n`);
for (const hit of hits) {
	const where = hit.line ? `${hit.target}:${hit.line}` : `${hit.target} (${hit.key})`;
	console.error(`${where} [${hit.label}]`);
	console.error(`  ${hit.text}`);
}
console.error("\nRewrite the sentence with the concrete work. See docs/copy-rules.md.");
process.exit(1);
