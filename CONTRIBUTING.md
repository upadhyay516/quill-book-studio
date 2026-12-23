# Contributing to Quill

A useful change starts with a writing problem. Describe the passage, editing action or export that exposed it. Replace any private material with a short fictional sample.

## Local checks

Use Node.js 24 and run `npm ci --ignore-scripts`, `npm test` and `npm run build` in order. Follow the [local setup](README.md#run-locally) to serve the result. The test suite uses synthetic inputs and mocked services.

For model changes, run the relevant optional check.

- `node scripts/ollama-smoke.mjs` streams a lighthouse title from a running local Ollama instance with an installed model.
- `node scripts/local-model.mjs` exercises the CPU model and may download weights.

## Review a change as a writer

1. In a fresh browser profile, create a book with a written chapter and a blank one.
2. Refresh and confirm both chapters survived. Navigate home with the feather and reopen the studio.
3. For drafting changes, verify the written chapter stays intact. Stop a generation and inspect the saved text.
4. Export JSON, import it as a separate copy and compare titles, chapter order and prose. Open the EPUB in a reader for export changes.
5. Test narrow screens, keyboard navigation and reduced motion for UI changes.

## Send a pull request

Keep the diff focused. Add a regression test for a fixed bug. Explain how you tested the change and include a screenshot for visual work. Keep handwritten pages and worker code in dist. Leave generated bundles, downloaded models, credentials and manuscript backups out of Git.
