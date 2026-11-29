# Current Feature: Profile and security settings

## Status

Completed (merged `116c86b` via PR #3, v0.3.0)

## Goals

- **Profile (F-SEC-01):** a signed-in user can change their name, base currency and region
  (locale), and sees a preview of how amounts and dates will look. Base currency and locale are
  stored on the user, validated on the server, and picked from fixed lists in `@pluthos/domain`.
- **Sign-up picks a sensible region:** the device's locale, matched to the supported list
  (exact tag, then same language), falling back to `hr-HR`. Base currency defaults to EUR.
- **Two-factor (F-SEC-02):** turn on with password → QR code and the key for manual entry →
  confirm with a 6-digit code → backup codes shown once. Turn off and make new backup codes,
  each behind the password.
- **Password:** change it (current + new, 12-character minimum); other devices are signed out.
- **Signed-in devices (F-SEC-02, proposed):** list sessions, sign out one, or every other one.
- More tab links to Profile and Security; both screens work at phone and desktop widths, light
  and dark, with no state shown by colour alone.

## Notes

- Inline spec: implementation plan Phase 1 ("Done when: sign-up, sign-in with MFA, profile
  edit and sign-out work on all three platforms") and feature spec F-SEC-01, F-SEC-02.
- Out of scope here: email change (needs the Resend flow), default budgeting method (only
  zero-based exists, Q3), notification settings, data export (F-TAX-03, Phase 4), account
  deletion, passkeys (N8) and the account switcher (Q12) until their prototypes pass.
- Date format follows the locale through `Intl`; there is no separate date-format setting.
- Base currency can change freely while there is no money data. Once wallets exist (Phase 2),
  changing it must re-derive totals, not rewrite stored amounts.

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

### 2026-11-29 — Profile and security settings (branch `claude/project-thread-bin3jr`, merged `116c86b` via PR #3, **v0.3.0**)

- Spec: inline (implementation plan Phase 1 exit criteria "profile edit" and "sign-in with MFA";
  feature spec F-SEC-01, F-SEC-02), no file. Dev doc:
  `docs/2026-11-29/profile-and-security-settings.md`.
- **Decisions:** Nikola asked to continue the plan, approved the commit and PR on a decision card,
  and merged it. Taken by recommendation, not by the owner: base currency and locale are BetterAuth
  `user.additionalFields` (columns on `user`), not a separate profile table, so BetterAuth's own
  `update-user` route validates them with the domain schemas and no new route was needed; 13 base
  currencies (euro plus the EU and nearby non-euro currencies) and 8 regions, labels in English;
  `hr-HR` is the fallback region and EUR the default currency; a password change always signs out
  other devices (no opt-out); backup codes are shown once; the QR code is always dark on light so
  it scans in dark mode; the signed-in devices list is the "proposed" part of F-SEC-02.
- **Found in the browser, not by tests:** two-factor sign-in had never worked. The root layout
  returned `null` whenever `useSession()` was pending, and BetterAuth sets `isPending` again on
  every session refetch while signed out (after the password step that returns
  `twoFactorRedirect`, and on window refocus). The navigator unmounted and reset to sign-in. Fixed
  with a first-load latch in `app/_layout.tsx`. Also: React Native Web 0.21 silently drops
  `accessibilityState`, so `aria-checked` / `aria-selected` / `aria-disabled` / `aria-busy` are
  used instead (tab bar, choice rows, buttons).
- **Traps found on the way:** Prisma 7 `migrate dev` no longer runs `generate`, and a stale client
  makes BetterAuth throw `SchemaMismatchError` (500s); `verify-totp` replaces the session, so later
  calls must use the new cookie (see `auth.test.ts`); starting Expo with `CI=1` turns off Metro's
  file watching, so edits are silently not served.
- Verified: lint and type check clean; 32 domain tests (11 new) and 23 API tests (9 new, against a
  real Postgres 16) pass; the validators were mutation-checked (removing them turns 2 named tests
  red); `pnpm build` passes (Worker 1.72 MB gzipped); on a fresh database the migrations apply and
  `prisma migrate diff` finds no difference. Chromium walkthrough against `wrangler dev` at 390 px
  and 1280 px, light and dark: region picked from the browser locale, profile saved and kept after
  a reload, two-factor enrolment with a real TOTP, wrong-password and wrong-code messages, a second
  device signed in with a code and then signed out from the list, password change, two-factor off,
  sign-in with the new password. CI on PR #3 green (quality, migration check, gitleaks, audit).
- **Neon:** Nikola created the Neon project during this feature (`Pluthos Core`,
  `crimson-truth-34662595`, Frankfurt). Both migrations were applied to its **dev** branch with
  `prisma migrate deploy` over the direct (non-pooler) host, from Nikola's PC, whose local
  `.dev.vars` now points at dev. Production was not touched. `CLAUDE.md` guardrails name the
  project (second commit of PR #3). The `neondb_owner` password was pasted into the project chat;
  Nikola was asked to reset it, at least on production.
- **GitHub:** a ruleset requiring pull requests first targeted every branch, which refused even the
  working-branch push; Nikola retargeted it to the default branch. The DCO app came online with this
  PR and flagged its commits (author `Claude <noreply@anthropic.com>`, no `Signed-off-by`); it was
  set to pass before the merge. **Decided by Nikola, 2026-11-29:** no Claude attribution anywhere
  (commit authors, trailers, PR descriptions); commits are authored and signed off as
  `nstefan55 <121696125+nstefan55@users.noreply.github.com>` (`git commit -s`). Commits already on
  main keep their old author; main's history is not rewritten.
- **Not verified:** native Android and iOS builds (including "Open in authenticator app", which
  only shows on native); the desktop sidebar layout (settings span the full width until it lands);
  email change and account deletion (out of scope); password-hash CPU time on the Workers free plan.
- Must not be tidied up: the `loaded` latch in `app/_layout.tsx` (removing it brings back the
  two-factor sign-in bug); the `inferAdditionalFields` block in `lib/auth-client.ts` mirrors the
  server's `user.additionalFields` by hand because the app cannot import `apps/api`, so change
  both together. Once wallets exist (Phase 2), changing the base currency must re-derive totals,
  never rewrite stored amounts.
