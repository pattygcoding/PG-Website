# Site copy rules

English copy for pattygcoding.com lives in `src/assets/lang/en_us.json`. Three
meta descriptions are hardcoded and get checked too: `index.html` (name, og, and
twitter description) and the `portfolio` entry in `scripts/generate-og-pages.ts`.
The other locale files are translations of the English and are not edited by hand.

The rules are enforced by `scripts/check-copy.mjs` (`yarn check:copy`), by the
vitest suite (`scripts/copyRules.test.mjs`), and by a pre-commit hook. The
patterns live in `scripts/copyRules.mjs`. The longer engineering standards live
in the `Pattygcoding-Agent-Standards` repo.

## Banned phrasing

Never use these in UI copy, headings, buttons, descriptions, meta tags, or docs,
in any casing or tense:

- Hype words: seamless, revolutionary, game-changing, cutting-edge, next-gen,
  state-of-the-art, world-class, enterprise-grade, best-in-class, all-in-one,
  turnkey, future-proof, unleash, supercharge, empower, elevate, effortless,
  magic, transformative, innovative, unparalleled, pioneering, robust, dynamic,
  comprehensive, extensive, polished, streamline, leverage, utilize, employ,
  impactful, actionable, scalable, holistic, synergy, mindset, thought leader
- Portfolio fluff: passionate, crafted, showcase, from the ground up, the power
  of, journey, dive in, dive deep, delve, at the intersection of, a testament
  to, rich tapestry, in this digital world, commitment, dedicated to, strong
  instincts, product thinking, data-driven, exceptional problem-solving,
  demonstrating, serves as, a pivotal role, team player, detail oriented,
  results driven, spearheaded, fostered, tech savvy, self starter, excellent
  communicator, improved efficiency by, significant growth, excellent, crucial,
  paramount, meticulous, rigorous, curated, vibrant, myriad, plethora,
  intentional, deliberate, thoughtful, ecosystem, best practices,
  mission-critical
- Contrastive crutches: instead of, rather than, not just, not only, and beyond,
  "it's not X, it's Y", moreover, furthermore, in summary, in conclusion, it is
  important to note, keen, great question, let that sink in, here's the thing,
  despite these challenges, you're absolutely right
- Vague claims and fake proof: 10x, thousands of hours, pinpoint accuracy,
  100% accurate, 100% error-free, blazing fast, world's best/first/only, lorem
  ipsum, coming soon
- Punctuation and typos: em dash (use a colon, comma, period, or parentheses),
  double hyphen, avaliable, inquires, seperate, recieve, occured

Do not swap a banned phrase for a synonym of the same claim. Replace the claim
with the concrete work and the measured result. Keep only numbers that already
exist in the source data.

## Rules the scanner cannot check

- No three-item stacks unless the facts really are three (`yarn audit:copy`
  reports them for review).
- No invented testimonials, user counts, awards, or press mentions.
- No placeholder or coming-soon content in production.
- Buttons say what happens next ("Export PDF"), not "Get Started Now".
- Plain past-tense verbs: built, parsed, exported, measured, reduced.
- No same sentence template repeated across every project blurb.

## Workflow

1. Edit `src/assets/lang/en_us.json` only. Never rename or delete existing keys.
   Keep `{placeholders}` identical.
2. Run `yarn check:copy` and `yarn audit:copy`.
3. Run `yarn test`, `yarn typecheck`, `yarn lint`, and `yarn build`.
4. Translations for other locales are regenerated separately with `yarn translate`.
