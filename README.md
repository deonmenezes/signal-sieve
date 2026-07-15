# Signal Sieve

Signal Sieve is a local-first working-set planner for AI context. Paste a task plus notes, logs, docs, or transcript fragments; it separates the material into **Keep now**, **Cache**, and **Evict** lanes, explains each suggestion, and exports the reviewed working set as Markdown.

The app is intentionally heuristic and inspectable. It does not call a model, upload text, or claim to know what is important better than the user.

## Why now

Several current builder conversations are converging on the same practical problem: larger context capacity does not automatically create a clean, relevant working set.

- A fresh context-window game framed token routing and context pressure as an interaction problem: [X post](https://x.com/i/status/2077216902170972257)
- A detailed builder thread argued for treating agent context as a cache with explicit working-set and eviction decisions: [X post](https://x.com/i/status/2077139138458050930)
- A current local-first workflow discussion emphasized keeping personal work context on-device: [X post](https://x.com/i/status/2077203746082484725)
- Another recent post described using per-source budgets when a corpus can fit directly in context: [X post](https://x.com/i/status/2077196503672574218)

These posts are problem signals, not product specifications or authoritative claims.

## Existing-solutions preflight

Before building, GitHub searches covered prompt-context analyzers, token counters, context capture tools, and local-first agent memory. Token counters and page-capture utilities already exist, while mature projects such as [screenpipe](https://github.com/mediar-ai/screenpipe) address local activity capture and searchable memory. Signal Sieve is a smaller complement: it neither captures activity nor estimates provider-specific billing. It creates a reviewable working set for one immediate task.

## Features

- Runs entirely in the browser; no account, API, analytics, or storage
- Splits paragraphs or long line streams into reviewable blocks
- Scores task-term overlap, constraints, decisions, failures, repetition, and diagnostic noise
- Explains every recommendation in plain language
- Lets the user override any lane
- Shows estimated tokens kept and working-set reduction
- Copies only reviewed **Keep now** blocks as structured Markdown
- Includes sample data, inline empty/error guidance, keyboard-friendly controls, responsive layout, and reduced-motion support

Token counts use a deliberately rough `characters / 4` estimate. They are for relative planning, not provider billing.

## Development

Requires Node.js 20 or newer. There are no runtime dependencies.

```bash
npm run dev
npm run check
npm test
npm run build
```

The production build is written to `dist/`.

## Privacy

User-entered context remains in the current browser tab. Signal Sieve has no backend and does not persist input. The stylesheet requests two display fonts from Google Fonts; input content is never part of that request.

## License

[MIT](LICENSE)
