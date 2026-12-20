#!/usr/bin/env node
// Reports three-item stacks ("item, item, and item") in site copy.
// Report only: a three-item list is fine when the facts are three.
// Run with `yarn audit:copy`.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COPY_TARGETS, findTriads } from "./copyRules.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function flatten(value, trail, out) {
	if (typeof value === "string") {
		out.push({ key: trail, text: value });
		return;
	}
	if (Array.isArray(value)) {
		value.forEach((item, index) => flatten(item, `${trail}[${index}]`, out));
		return;
	}
	if (value && typeof value === "object") {
		for (const [key, child] of Object.entries(value)) {
			flatten(child, trail ? `${trail}.${key}` : key, out);
		}
	}
}

const entries = [];
for (const { file, kind } of COPY_TARGETS) {
	const source = readFileSync(path.join(root, file), "utf8");
	if (kind === "json") {
		const strings = [];
		flatten(JSON.parse(source), "", strings);
		for (const entry of strings) {
			if (entry.text.length > 40) entries.push({ target: file, key: entry.key, text: entry.text });
		}
	} else {
		source.split(/\r?\n/).forEach((line, index) => {
			if (line.trim().length > 40) entries.push({ target: file, key: `line ${index + 1}`, text: line.trim() });
		});
	}
}

const hits = [];
for (const entry of entries) {
	for (const triad of findTriads(entry.text)) {
		hits.push({ ...entry, triad });
	}
}

if (hits.length === 0) {
	console.log(`audit:copy passed. No three-item stacks in ${entries.length} strings.`);
	process.exit(0);
}

console.log(`audit:copy found ${hits.length} three-item stack${hits.length === 1 ? "" : "s"}. Review each one:\n`);
for (const hit of hits) {
	console.log(`${hit.target} (${hit.key})`);
	console.log(`  triad: ${hit.triad}`);
	console.log(`  text:  ${hit.text}\n`);
}
console.log("Keep a triad only when the facts are three. See docs/copy-rules.md.");
