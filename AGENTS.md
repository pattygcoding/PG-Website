# AGENTS.md

Project instructions for coding agents (Cline, Claude Code, Codex, Hermes) working
in this repository.

## Copy rules (hard requirement)

Site copy is checked automatically. Before you finish any change that touches
English text:

1. Read `docs/copy-rules.md`.
2. Edit `src/assets/lang/en_us.json` for UI copy. Do not edit the other locale
   files (`*_*.json` other than `en_us.json`) unless the task says to translate.
3. Never rename or delete existing i18n keys. Keep `{count}`, `{languages}`,
   `{patterns}`, `{implementations}`, `{items}` placeholders identical.
4. If you change `tab.description` or the portfolio blurb, also update the
   hardcoded meta descriptions in `index.html` and `scripts/generate-og-pages.ts`.
5. Run `yarn check:copy` and `yarn audit:copy`. Both must pass or be reviewed.
6. Run `yarn test`, `yarn typecheck`, `yarn lint`, and `yarn build`.

Write copy that states what the software does, the constraint behind it, and the
measured result. No hype words, no em dashes, no "instead of / not just"
contrasts, no three-item stacks unless the facts are three, no invented metrics.
The full banned list and the reasoning are in `docs/copy-rules.md`.

## Project notes

- React + Vite, TypeScript. Build output goes to `build/`.
- `yarn build` runs `tsc --noEmit && vite build` then the OG page and redirect
  generators. Deploy is `gh-pages -d build`; `predeploy` runs the copy check
  before anything is published.
- Tests are vitest (`yarn test`). `scripts/copyRules.test.mjs` fails the suite on
  banned phrasing.
- Do not reformat unrelated lines or files in a diff.
