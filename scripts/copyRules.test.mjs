import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COPY_TARGETS, RULES, collectCopyHits } from "./copyRules.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadTargets() {
	return COPY_TARGETS.map(({ file, kind }) => ({
		file,
		kind,
		source: readFileSync(path.join(root, file), "utf8"),
	}));
}

describe("site copy", () => {
	it("contains no banned phrasing", () => {
		const hits = collectCopyHits(loadTargets(), RULES);
		const report = hits.map((hit) => `${hit.target} ${hit.key || hit.line} [${hit.label}]: ${hit.text}`).join("\n");
		expect(report).toBe("");
	});

	it("flags banned phrasing in a sample", () => {
		const hits = collectCopyHits(
			[{ file: "sample.json", kind: "json", source: JSON.stringify({ a: "A seamless platform that unleashes growth." }) }],
			RULES,
		);
		expect(hits.map((hit) => hit.label)).toEqual(["seamless/seamlessly", "unleash"]);
	});
});
