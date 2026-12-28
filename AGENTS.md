<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Read-aloud voice
Fixed sentences are pre-recorded in `public/voice` (Kokoro `bf_emma`). After changing a step, a card
phrase or anything else that is read aloud, rerun `scripts/voice-lines.ts` then `scripts/make-voice.py`
(see its header). Anything without a recording falls back to the device voice.
