// Shared rules and scanner for site copy (src/assets/lang/en_us.json plus the
// few English strings hardcoded in index.html and the OG page generator).
// Keep rules in sync with docs/copy-rules.md and the pattygcoding AI Rules repo.

export const COPY_TARGETS = [
	{ file: "src/assets/lang/en_us.json", kind: "json" },
	{ file: "index.html", kind: "text" },
	{ file: "scripts/generate-og-pages.ts", kind: "text" },
];

// Apology for the curly apostrophe, since copy uses typographic quotes.
const APOS = "['\u2019]";

// Every rule fails the check. Each pattern is matched against one string at a time
// (JSON: each string value; text files: each line).
export const RULES = [
	// Hype and buzzwords.
	{ label: "seamless/seamlessly", pattern: /\bseamless(?:ly)?\b/i },
	{ label: "revolutionary", pattern: /\brevolutionar\w*\b/i },
	{ label: "game changer", pattern: /\bgame[- ]?chang(?:er|ing)\b/i },
	{ label: "cutting edge", pattern: /\bcutting[- ]edge\b/i },
	{ label: "next-gen", pattern: /\bnext[- ]gen\b/i },
	{ label: "state of the art", pattern: /\bstate[- ]of[- ]the[- ]art\b/i },
	{ label: "world-class", pattern: /\bworld[- ]class\b/i },
	{ label: "enterprise-grade", pattern: /\benterprise[- ]grade\b/i },
	{ label: "best in class", pattern: /\bbest[- ]in[- ]class\b/i },
	{ label: "all-in-one", pattern: /\ball[- ]in[- ]one\b/i },
	{ label: "turnkey", pattern: /\bturnkey\b/i },
	{ label: "future-proof", pattern: /\bfuture[- ]proof\b/i },
	{ label: "unleash", pattern: /\bunleash\w*\b/i },
	{ label: "supercharge", pattern: /\bsupercharg\w*\b/i },
	{ label: "empower", pattern: /\bempower\w*\b/i },
	{ label: "elevate", pattern: /\belevat\w*\b/i },
	{ label: "effortless", pattern: /\beffortless(?:ly)?\b/i },
	{ label: "magic/magical", pattern: /\bmagic(?:al|ally)?\b/i },
	{ label: "transformative", pattern: /\btransformative\b/i },
	{ label: "state-of-the-art claim", pattern: /\binnovative\b/i },
	{ label: "unparalleled", pattern: /\bunparallel\w*\b/i },
	{ label: "cutting-edge claim (pioneering)", pattern: /\bpioneer\w*\b/i },
	{ label: "robust", pattern: /\brobust\b/i },
	{ label: "dynamic", pattern: /\bdynamic\b/i },
	{ label: "comprehensive", pattern: /\bcomprehensive(?:ly)?\b/i },
	{ label: "extensive", pattern: /\bextensive(?:ly)?\b/i },
	{ label: "polished", pattern: /\bpolished\b/i },
	{ label: "streamline", pattern: /\bstreamlin\w*\b/i },
	{ label: "leverage", pattern: /\bleverag\w*\b/i },
	{ label: "utilize", pattern: /\butiliz\w*\b/i },
	{ label: "employ", pattern: /\bemploy(?:ed|ing|s)?\b/i },
	{ label: "impactful", pattern: /\bimpactful\b/i },
	{ label: "actionable", pattern: /\bactionable\b/i },
	{ label: "scalable", pattern: /\bscalable\b/i },
	{ label: "holistic", pattern: /\bholistic\b/i },
	{ label: "synergy", pattern: /\bsynerg\w*\b/i },
	{ label: "mindset", pattern: /\bmindset\b/i },
	{ label: "thought leader", pattern: /\bthought[- ]leader\b/i },
	{ label: "scalability claim", pattern: /\benterprise[- ]ready\b/i },

	// Portfolio fluff.
	{ label: "passionate", pattern: /\bpassion(?:ate|ately)?\b/i },
	{ label: "crafted", pattern: /\bcrafted\b/i },
	{ label: "showcase", pattern: /\bshowcas\w*\b/i },
	{ label: "built from the ground up", pattern: /\bfrom the ground up\b/i },
	{ label: "the power of", pattern: /\bthe power of\b/i },
	{ label: "journey", pattern: /\bjourney\b/i },
	{ label: "dive in/deep", pattern: /\bdive (?:in|deep)\b/i },
	{ label: "delve", pattern: /\bdelv(?:e|es|ed|ing)\b/i },
	{ label: "at the intersection of", pattern: /\bat the intersection of\b/i },
	{ label: "a testament to", pattern: /\ba testament to\b/i },
	{ label: "rich tapestry", pattern: /\brich tapestry\b/i },
	{ label: "in this digital world", pattern: /\bin this digital (?:world|age|landscape)\b/i },
	{ label: "commitment", pattern: /\bcommitment\b/i },
	{ label: "dedicated to", pattern: /\bdedicat\w*\b/i },
	{ label: "strong instincts", pattern: /\bstrong instincts?\b/i },
	{ label: "product thinking", pattern: /\bproduct thinking\b/i },
	{ label: "data-driven", pattern: /\bdata[- ]driven\b/i },
	{ label: "exceptional problem-solving", pattern: /\bexceptional problem[- ]solving\b/i },
	{ label: "demonstrating", pattern: /\bdemonstrat\w*\b/i },
	{ label: "serves as", pattern: /\bserves? as\b/i },
	{ label: "a pivotal role", pattern: /\ba pivotal role\b/i },
	{ label: "team player", pattern: /\bteam[- ]player\b/i },
	{ label: "detail oriented", pattern: /\bdetail[- ]oriented\b/i },
	{ label: "results driven", pattern: /\bresults[- ]driven\b/i },
	{ label: "spearheaded", pattern: /\bspearhead(?:ed|ing|s)?\b/i },
	{ label: "fostered", pattern: /\bfoster(?:ed|ing|s)?\b/i },
	{ label: "tech savvy", pattern: /\btech[- ]savvy\b/i },
	{ label: "self starter", pattern: /\bself[- ]starter\b/i },
	{ label: "excellent communicator", pattern: /\bexcellent communicator\b/i },
	{ label: "improved efficiency by ___", pattern: /\bimproved efficiency by\b/i },
	{ label: "leveraged synergies", pattern: /\bleverag\w*\s+synerg\w*/i },
	{ label: "significant growth", pattern: /\bsignificant growth\b/i },
	{ label: "excellent", pattern: /\bexcellent\b/i },
	{ label: "crucial", pattern: /\bcrucial\b/i },
	{ label: "paramount", pattern: /\bparamount\b/i },
	{ label: "meticulous", pattern: /\bmeticulous\w*\b/i },
	{ label: "rigorous", pattern: /\brigorous\w*\b/i },
	{ label: "curated", pattern: /\bcurated\b/i },
	{ label: "vibrant", pattern: /\bvibrant\b/i },
	{ label: "myriad", pattern: /\bmyriad\b/i },
	{ label: "plethora", pattern: /\bplethora\b/i },
	{ label: "intentional", pattern: /\bintentional(?:ly)?\b/i },
	{ label: "deliberate", pattern: /\bdeliberate(?:ly)?\b/i },
	{ label: "thoughtful", pattern: /\bthoughtful\w*\b/i },
	{ label: "ecosystem", pattern: /\becosystem\b/i },
	{ label: "best practices", pattern: /\bbest practices\b/i },
	{ label: "mission-critical", pattern: /\bmission[- ]critical\b/i },

	// Contrastive crutches and narrator commentary.
	{ label: "instead of", pattern: /\binstead of\b/i },
	{ label: "rather than", pattern: /\brather than\b/i },
	{ label: "not just", pattern: /\bnot just\b/i },
	{ label: "and beyond", pattern: /\band beyond\b/i },
	{ label: "not only", pattern: /\bnot only\b/i },
	{ label: "\"it's not X, it's Y\"", pattern: new RegExp(`\\bit${APOS}s not\\b[^.!?]{0,80}?\\b(?:it|that)${APOS}s\\b`, "i") },
	{ label: "moreover", pattern: /\bmoreover\b/i },
	{ label: "furthermore", pattern: /\bfurthermore\b/i },
	{ label: "in summary", pattern: /\bin summary\b/i },
	{ label: "in conclusion", pattern: /\bin conclusion\b/i },
	{ label: "it is important to note", pattern: new RegExp(`\\b(?:it is|it${APOS}s) important to note\\b`, "i") },
	{ label: "keen", pattern: /\bkeen\b/i },
	{ label: "great question", pattern: /\bgreat question\b/i },
	{ label: "let that sink in", pattern: /\blet that sink in\b/i },
	{ label: "here's the thing", pattern: new RegExp(`\\bhere${APOS}s the thing\\b`, "i") },
	{ label: "despite these challenges", pattern: /\bdespite these (?:challenges|changes|obstacles|setbacks)\b/i },
	{ label: "you're absolutely right", pattern: /\babsolutely right\b/i },

	// Vague claims and fake proof.
	{ label: "10x claim", pattern: /\b10x\b/i },
	{ label: "save thousands of hours", pattern: /\bthousands of hours\b/i },
	{ label: "pinpoint accuracy", pattern: /\bpinpoint accuracy\b/i },
	{ label: "100% accurate/error-free", pattern: /\b100% (?:accurate|error[- ]free)\b/i },
	{ label: "blazing fast", pattern: /\bblazing(?:ly)? fast\b/i },
	{ label: "world's best", pattern: /\bworld${APOS}s (?:best|first|only)\b/i },
	{ label: "lorem ipsum", pattern: /\blorem ipsum\b/i },
	{ label: "coming soon", pattern: /\bcoming soon\b/i },

	// Punctuation and typos that keep showing up.
	{ label: "em dash", pattern: /\u2014/ },
	{ label: "double hyphen", pattern: /--/ },
	{ label: "avaliable typo", pattern: /\bavaliable\b/i },
	{ label: "inquires typo", pattern: /\binquires\b/i },
	{ label: "seperate typo", pattern: /\bseperate\b/i },
	{ label: "recieve typo", pattern: /\brecieve\b/i },
	{ label: "occured typo", pattern: /\boccured\b/i },
];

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

// Returns [{ target, key, line, label, text }] for every banned-phrase hit.
export function collectCopyHits(targets, rules) {
	const hits = [];
	for (const target of targets) {
		const lines = target.source.split(/\r?\n/);
		if (target.kind === "json") {
			const strings = [];
			flatten(JSON.parse(target.source), "", strings);
			for (const entry of strings) {
				for (const rule of rules) {
					if (rule.pattern.test(entry.text)) {
						hits.push({ target: target.file, key: entry.key, line: 0, label: rule.label, text: entry.text });
					}
				}
			}
			continue;
		}
		lines.forEach((line, index) => {
			for (const rule of rules) {
				if (rule.pattern.test(line)) {
					hits.push({ target: target.file, key: "", line: index + 1, label: rule.label, text: line.trim() });
				}
			}
		});
	}
	return hits;
}

// Finds "item, item, and item" stacks. Report only; a human decides whether the
// facts really are three.
const TRIAD = /(?:^|[\s(])([^,;:.()]{2,60}),\s([^,;:.()]{2,60}),\s(?:and|&)\s([^,;:.()]{2,60})/g;

export function findTriads(text) {
	const found = [];
	const seen = new Set();
	TRIAD.lastIndex = 0;
	let match = TRIAD.exec(text);
	while (match) {
		const items = [match[1], match[2], match[3]];
		const before = text.slice(Math.max(0, match.index - 2), match.index);
		const partOfLongerList = /,\s*$/.test(before);
		const joinedByAnd = items.some((item) => /\b(?:and|&)\b/.test(item));
		if (!partOfLongerList && !joinedByAnd) {
			const triad = match[0].trim();
			if (!seen.has(triad)) {
				seen.add(triad);
				found.push(triad);
			}
		}
		match = TRIAD.exec(text);
	}
	return found;
}
