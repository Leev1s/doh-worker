# Repository Guidelines

## Purpose

This repository contains a DNS-over-HTTPS Worker with two supported deployment paths:

- `src/index.ts`: the primary TypeScript implementation for Wrangler-based development and deploys
- `web-ui/worker.js`: the single-file JavaScript variant for direct paste deployment in the Cloudflare Web UI

Keep both variants functional, but treat the Wrangler TypeScript version as the source of truth for behavior.

## Structure

- `src/`
  - Main Worker implementation for local development and `wrangler deploy`
- `web-ui/`
  - Copy-paste deployment artifact for the Cloudflare dashboard
- `wrangler.jsonc`
  - Wrangler entrypoint and environment configuration
- `README.md`
  - Must document both deployment paths clearly

## Working Rules

- Prefer making behavior changes in `src/index.ts` first.
- When behavior changes affect request handling, keep `web-ui/worker.js` aligned unless the change is explicitly Wrangler-only.
- Keep the Web UI version dependency-free and single-file.
- Do not introduce build steps just to generate the Web UI version unless explicitly requested.
- Keep the project simple and UNIX-like: minimal moving parts, clear defaults, no unnecessary abstractions.

## Deployment Notes

- Wrangler path:
  - Use `npx wrangler login`, `npx wrangler whoami`, and `npx wrangler deploy`
  - `UPSTREAM_DOH` is configured through `wrangler.jsonc`
- Web UI path:
  - Paste `web-ui/worker.js` into the Cloudflare dashboard editor
  - Prefer inline constants over extra configuration for this variant

## Validation

- Run `npm run typecheck` after TypeScript changes.
- If local `wrangler dev` is used in a restricted environment, prefer project-local `XDG_*` and `TMPDIR` overrides as documented in `README.md`.
- When changing public behavior, keep the smoke-test examples in `README.md` up to date.

## Documentation Expectations

- `README.md` should always explain:
  - what the Worker does
  - how to run it locally
  - how to deploy with Wrangler
  - how to deploy by pasting into the Cloudflare Web UI
- If one deployment path gains a new capability or limitation, document it explicitly.
