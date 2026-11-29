# Current Feature

## Status

Completed — project foundation (Phase 0 checks and Phase 1 scaffold), merged in `9225be2`, v0.2.0

## Goals

- One pnpm monorepo: Expo app (`apps/mobile`), API (`apps/api`), landing page (`apps/landing`),
  shared money logic (`packages/domain`) and design tokens (`packages/design`).
- Answer the Phase 0 stack questions by running them: Prisma 7 on Workers, BetterAuth on Workers
  with UUIDv7 ids, Uniwind on Expo SDK 58 web, Worker bundle size.
- Sign-up, sign-in, sessions and sign-out working end to end in the browser.
- The app shell from the design system: five tabs, the floating tab bar with "+", light and dark.
- Money in integer minor units with banker's rounding and allocation, tested.
- Field-level envelope encryption for secrets (safety rule S3), tested.
- Licence (AGPL-3.0 + app-store permission), contribution guide, CI with secret scanning.
- Project instructions and coding standards rewritten for the decided stack.

## Notes

- Inline spec: the Phase 0 and Phase 1 rows of `context/implementation-plan-spec.md` plus the
  decisions log. No spec file to archive.
- iOS launches as a home-screen web app (decision 2026-11-29), so no native iOS build in Phase 1.

## History

<!--
Append-only. Newest entries at the BOTTOM. One entry per landed feature.

This section is the project's memory. Write each entry so that a session opening this file in six
months can reconstruct not just what was built but why. See @context/ai-interaction.md → "Why step
10 matters more than it looks".

Entry shape — adapt, don't pad:

### YYYY-MM-DD — Feature Name (branch `feature/x`, merged `abc1234`, **v0.5.0**)
- Spec: `context/features/commited/x-spec.md` (or "inline spec, no file")
- What it does, in one or two sentences. What existed before it, and why that was wrong.
- **Decisions taken at `start`:** which options were offered, which the user chose, and the
  reasoning that survived. Mark the ones taken by recommendation versus by the user's call.
- The load-bearing design choice, and the alternative that was rejected — with the reason. This is
  the single most valuable line in the entry.
- Anything found by running the thing that the tests could not have caught.
- Verified: lint / typecheck / tests (count) / build, plus what was checked in the browser and how.
- **Not verified (stated, not implied):** the paths that were reasoned about but never executed.
- Known ceilings, deliberate simplifications, and anything the next person must not "tidy up".
- Anything requiring a human outside the code (a dashboard setting, an env var in the host) —
  the app cannot detect these, so if it is not written here it is lost.
-->

### 2026-11-29 — Project foundation (branch `claude/project-thread-bin3jr`, merged `9225be2` via PR #1, **v0.2.0**)

- Spec: inline (implementation plan Phase 0 and Phase 1, decisions log), no file. Dev doc:
  `docs/2026-11-29/project-foundation.md`.
- Turns the template repo into the real monorepo: Expo app, Hono API on Workers, landing page,
  `@pluthos/domain` and `@pluthos/design`. Before this, `main` held only the app-template
  workflow, and `coding-standards.md` described Next.js, which this project does not use.
- **Decisions:** the stack is the owner's (decisions log N10, D9, I6). Nikola chose on 2026-11-29
  to launch iOS as a home-screen web app; that entry was added to `context/decisions-log.md` in the
  repo copy. Taken by recommendation, not by the owner: pnpm with `node-linker=hoisted`, Vitest
  inside workerd, ESLint only for the app, files placed as `.github/CONTRIBUTING.md` and a plain
  `LICENSE-EXCEPTION` (the workflow forbids new root markdown files, the decisions log named
  `.md` files at the root).
- **Load-bearing choice:** API tests run inside workerd (`@cloudflare/vitest-plugin`), not Node.
  Prisma's `workerd` client fails to load in Node, and testing in a different runtime from
  production would hide exactly the Worker-only failures Phase 0 was meant to find.
  `@cloudflare/vitest-pool-workers` is deprecated; the plugin replaces it.
- BetterAuth's `account` table is mapped to `sign_in_method`, so "account" stays free for the
  N1 naming decision. Its 1.7 `two_factor` table needs `verified`, `failedVerificationCount` and
  `lockedUntil`; without them sign-in throws `SchemaMismatchError` at runtime, not at build.
- Found by running it, not by tests: Uniwind needs the generated `uniwind-types.d.ts` committed
  for `tsc`; `expo install` and `expo start` need `EXPO_OFFLINE=1` behind a proxy that blocks
  `api.expo.dev`; the root `.gitignore` only ignored the root `node_modules`, and `.dev.vars` (real
  local secrets) was not ignored at all. Both fixed.
- Verified: `pnpm lint` clean; `pnpm typecheck` clean; tests 21 domain + 14 API (7 envelope,
  2 HTTP, 5 against a real Postgres 16) all pass; design-token drift check passes;
  `pnpm build` passes (web export, Worker dry run 1.64 MB gzipped, landing page). In Chromium via
  Playwright against `wrangler dev`: sign-up, dashboard, all tabs, session survives a reload,
  sign-out, no console errors; light, dark and desktop screenshots checked by eye. Landing page
  checked at 390 px and 1280 px, light and dark, no horizontal scroll, fonts load.
- **Not verified:** any native build (Android, iOS); two-factor sign-in end to end (the screen
  exists, enrolment UI does not); email sending through Resend; Hyperdrive and Neon (no project
  yet); password hashing CPU time against the Workers free plan's 10 ms limit; Q12 (multi-session
  on Expo) and N8 (passkeys) prototypes.
- CI passed on PR #1 (lint, types, 35 tests with the Postgres service, all builds, audit,
  migration check). Found by CI, not locally: gitleaks flagged the fixed `BETTER_AUTH_SECRET` in `app.test.ts`
  (a test value). It is now generated per run, and the old commit's fingerprint is in
  `.gitleaksignore`, because the pull-request scan covers every commit in the PR.
- Must not be tidied up: `.npmrc` `node-linker=hoisted` (Metro breaks without it);
  `apps/mobile/src/uniwind-types.d.ts` (generated but needed by `tsc`); the `effect` override in
  `pnpm-workspace.yaml` (GHSA-7589-6fvf-x4pw, remove when Prisma ships the fix).
- Needs a human outside the code: install the DCO app on the repository
  (https://github.com/apps/dco); a lawyer's read of `LICENSE-EXCEPTION` before the repo goes
  public (optional per the decisions log); create the Neon project and Cloudflare Hyperdrive, then
  set the Worker secrets `BETTER_AUTH_SECRET`, `ENCRYPTION_KEK`, `BETTER_AUTH_URL`,
  `TRUSTED_ORIGINS` with `wrangler secret put`; write the Neon project name into `CLAUDE.md`.
