# Current Feature: iPhone home-screen app (iOS PWA)

## Status

Completed on the branch (v0.7.0); waiting for the commit and merge

## Goals

- **Installable web app:** a web manifest (name, icons including a maskable one, colours,
  standalone display, start URL and scope) linked from the page, so the web app can be added to
  the home screen on iPhone and installed on Android and desktop browsers.
- **iPhone specifics:** the 180 px apple-touch-icon, the home-screen meta tags (standalone,
  status bar, app title) and `viewport-fit=cover`, so the app runs full screen and the floating
  tab bar clears the home indicator through the safe-area insets.
- **Opens offline:** a service worker that precaches the exported app shell (HTML, JavaScript,
  fonts, icons), so the installed app starts without a connection and the sync skeleton's local
  store can do its job. Updates arrive on the next launch after a new version is deployed;
  nothing is cached across versions.
- **Dev stays clean:** the service worker is only registered in the exported build, never by the
  dev server.

## Notes

- Inline spec: decisions log "iOS launches as a home-screen web app" (Nikola, 2026-11-29);
  implementation plan Phase 1 "Done when: sign-up, sign-in with MFA, profile edit and sign-out
  work on all three platforms"; design system §15 (web icons, manifest colours `#0F3B57` and
  `#EEEAE2`).
- Expo 58 docs (guides/progressive-web-apps, guides/publishing-websites): with `web.output:
  "single"`, `public/index.html` is the HTML template and files in `public/` are copied to the root
  of `dist/`; Expo does not generate a manifest from `app.json`. The guide suggests Workbox for the
  service worker.
- No real iPhone in the cloud: the checks are Chromium's manifest and installability reports and
  an offline launch; the iPhone itself is checked by Nikola.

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

### 2026-11-29 — Project foundation (branch `claude/project-thread-bin3jr`, merged `692b5c2` via PR #1, **v0.2.0**)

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

### 2026-11-29 — Profile and security settings (branch `claude/project-thread-bin3jr`, merged `24d99ac` via PR #3, **v0.3.0**)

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
  `nstefan55 <121696125+nstefan55@users.noreply.github.com>` (`git commit -s`). Main's older
  commits were rewritten to match after PR #4 (see the 2026-11-29 history-rewrite entry below).
- **Not verified:** native Android and iOS builds (including "Open in authenticator app", which
  only shows on native); the desktop sidebar layout (settings span the full width until it lands);
  email change and account deletion (out of scope); password-hash CPU time on the Workers free plan.
- Must not be tidied up: the `loaded` latch in `app/_layout.tsx` (removing it brings back the
  two-factor sign-in bug); the `inferAdditionalFields` block in `lib/auth-client.ts` mirrors the
  server's `user.additionalFields` by hand because the app cannot import `apps/api`, so change
  both together. Once wallets exist (Phase 2), changing the base currency must re-derive totals,
  never rewrite stored amounts.

### 2026-11-29 — Tablet and desktop layouts (branch `claude/project-thread-bin3jr`, merged `af2f480` via PR #4, **v0.4.0**)

- Spec: inline (implementation plan Phase 1 "App shell", design system §6.2 and §6.3, the
  "Dashboard, web" artboard of the App UI design), no file. Dev doc:
  `docs/2026-11-29/tablet-and-desktop-layouts.md`.
- **Decisions:** Nikola asked to "review and continue"; the review of Phase 1 against main found
  the side rail and sidebar to be the next missing piece of the app shell. Taken by
  recommendation, not by the owner: the navigation lives in an `AppShell` beside the root stack
  rather than inside the tabs (so the settings screens keep it, with no route moves); the sidebar's
  More group holds only Settings, which opens the More screen, until Net worth, Habits and Reports
  exist; collapsing the desktop sidebar shows the rail, and the collapsed state is not saved; on
  the collapsed rail the "+" gives way to "Expand sidebar" because the top bar has "Add
  transaction"; the rail marks the current tab with the same surface pill as the sidebar.
- **Breakpoints:** until now `md:` and `lg:` in the app meant Tailwind's 768 and 1024 px, not the
  design's 600 and 1024. `packages/design/scripts/build.mjs` now writes the token breakpoints into
  `uniwind-theme.css` after clearing Tailwind's defaults (`--breakpoint-*: initial`), so `md` 600,
  `lg` 1024, `xl` 1440 and nothing else. Padding at 600–767 px changed from 20 to 24 px as a
  result, which is what the design asks for.
- **Deliberately not done:** the account and wallet list in the sidebar (Phase 2 wallets; no fake
  balances), the privacy toggle, the login switcher, the `Ctrl K` hint and command menu, the
  list + detail and inspector panes, and the banner, bottom sheet and inspector components (next).
- Verified: lint and type check clean; 32 domain and 23 API tests pass (against a real Postgres
  16; no new unit tests, as the change is UI only); `pnpm build` passes (Worker 1.72 MB gzipped)
  and the exported web CSS has only the 600, 1024 and 1440 px breakpoints; design-token drift
  check passes. Chromium walkthrough against `wrangler dev` at 390, 800, 1280 and 1600 px, light
  and dark: sidebar and rail navigation, into and out of the settings screens, collapse and
  expand, the quick-add sheet keeps the tab underneath marked, resizing from 800 to 390 px keeps
  the current screen, no horizontal scroll at 390 px, no console errors.
- **Trap:** the tab navigator keeps visited tabs mounted and marks the hidden ones `inert`, so a
  Playwright `visible` filter can still count their buttons (two "Add transaction" buttons after
  switching tab). Only one can be reached or seen.
- **Not verified:** native tablet builds (iPad, Android tablet in landscape, where the rail adds
  the left safe-area inset).
- Must not be tidied up: `AppShell` renders the same tree on every size (an empty navigation slot
  on phones) so crossing a breakpoint never remounts the navigator.

### 2026-11-29 — Banner, bottom sheet and inspector (branch `claude/project-thread-bin3jr`, merged `af2f480` via PR #4, **v0.5.0**)

- Spec: inline (implementation plan Phase 1 base components; design system §8.2, §8.3, §10), no
  file. Dev doc: `docs/2026-11-29/banner-bottom-sheet-and-inspector.md`.
- **Decisions:** Nikola asked to "review and continue" after the layouts commit; the review found
  nothing to fix, and these three were the base components Phase 1 still lacked. Taken by
  recommendation, not by the owner: a screen hands `Screen` a `detail` and `Screen` picks the
  inspector (Expanded, Wide) or the bottom sheet (Compact, Medium), so no screen decides; on
  tablets the sheet is centred and capped at 640 px until list + detail panes exist; the offline
  notice is the banner's first real use, with honest copy because nothing queues offline yet; the
  sheet closes on a drag of 80 px or more from its header; the banner's action is an underlined
  text button in the tone's text colour.
- **Deliberately not done:** no screen opens a sheet or inspector yet. Their first uses are quick
  add and transaction detail (Phase 2) and "how is this calculated" (Phase 3). The Safe-to-Spend
  explanation was considered and left for Phase 3, where the plan puts it. Dialog, toast and
  loading skeleton are not built.
- **Found in the browser, not by tests:** React Native Web's `Modal` is itself a
  `role="dialog"` with `aria-modal`, so a dialog role on the sheet made two nested dialogs; the
  label now goes on the `Modal`. Dragging the sheet with a mouse worked once and then never again:
  the first drag selected the title text, and the browser then started a native text drag on the
  next press, which swallows the move events. The header is `select-none`. With only
  `onMoveShouldSetPanResponder`, the header never became the responder on the web; it now claims
  the press at the start (the close button inside still claims its own presses first).
- Verified: lint and type check clean; 32 domain and 23 API tests pass (no new unit tests, UI
  only); `pnpm build` passes; design-token drift check passes. In Chromium against `wrangler dev`,
  through a temporary route that was deleted before the commit: five banner tones and the action;
  the sheet at 390 px closes on Escape, the X, the scrim, and a long drag with mouse and with
  touch, stays open after a short drag, and keeps keyboard focus inside; going offline shows the
  banner and coming back hides it; at 800 px the sheet is centred at 640 px; at 1280 px the
  detail is a 360 px inspector on the right and closes with its X; resizing from 1280 to 390 px
  with it open turns it into the sheet; light and dark; no console errors.
- **Not verified:** native iOS and Android (the drag, the Android back gesture, the modal's safe
  areas); a screen reader reading the banner as a status update.

### 2026-11-29 — Sync skeleton (branch `claude/project-thread-bin3jr`, merged `af2f480` via PR #4, **v0.6.0**)

- Spec: inline (implementation plan Phase 1 "Sync skeleton"; project spec API & sync; TickTick
  research §15), no file. Dev doc: `docs/2026-11-29/sync-skeleton.md`.
- **Decisions by Nikola (decision cards, 2026-11-29):** synced rows get their UUIDv7 on the device
  that makes them, so they can be made offline (the CLAUDE.md id rule and invariant 7 now say so;
  server-made ids with temporary ids on the device was not chosen); the local store is IndexedDB
  on the web and SQLite (`expo-sqlite`) on Android and native iOS (`expo-sqlite` everywhere was not
  chosen: experimental on the web, a 640 KB WebAssembly file, and COOP and COEP headers). Both are
  in `context/decisions-log.md`.
- **Taken by recommendation, not by the owner:** the etag is the user's change number at the row's
  last write, so one column serves as version and checkpoint; a per-user counter row
  (`sync_state`) serialises a user's batches, which is what makes "everything after N" safe (a
  Postgres sequence would let a later number commit first and be skipped); a pull reads all tables
  in one repeatable-read snapshot; on a conflict the device's changed fields win and the server's
  other fields stay (a delete always wins and carries no etag); one generic SQL layer for every
  synced table, with names checked by `defineEntity()` and values always bound, instead of
  per-model Prisma code, so the owner check lives in one place and is tested now; the client
  logic lives in `packages/domain` because that is where unit tests run (the app has none);
  routes are under `/api/v1` so the existing CORS applies; a POST must be JSON and, when it has
  an `Origin`, a trusted one; batches keep local order, cut into runs per entity, so a row
  reaches the server before a row pointing at it; the device store is cleared on sign-out and
  when another user signs in.
- **Deliberately not done:** no synced table (Phase 2); no "pending" clock or status in the UI,
  and the offline banner still says nothing saves offline (true until there is something to
  save); no warning on sign-out with unsent changes (Phase 2 must add one, because sign-out
  clears the store); no tombstone purge; no check that a reference column points at the same
  user's row (Phase 2 must add it with the first table that references another); no savepoint per
  item, so a database error in one item fails its whole batch with a 500.
- **Found on the way:** `pnpm lint` failed on `bottom-sheet.tsx` from v0.5.0 (`react-hooks/refs`
  on the gesture handlers, which read the close callback through a ref only inside callbacks). It
  is now a commented, line-level exception. v0.5.0 had been committed without a clean lint run.
  Also: the React Compiler may cache `engine.rows(entity)` if a hook re-renders by a counter, so
  the engine keeps one array per entity until the next change and `useSyncedRows` reads it with
  `useSyncExternalStore`.
- Verified: lint and type check clean; 46 domain tests (14 new) and 34 API tests (11 new, against
  a real Postgres 16) pass; `pnpm build` passes (Worker 1.73 MB gzipped) and the web export has no
  WebAssembly; design-token drift check passes. Mutation checks: removing the owner condition
  from the pull, update, delete or own-row lookup, the etag check, the counter step or the origin
  check turns a named API test red; breaking conflict rebasing, retried adds, the add-then-delete
  shortcut, the overlay of local edits, the etag hand-off between queued edits or the closed-engine
  guard turns a named domain test red. Not mutation-tested: the repeatable-read snapshot
  (a timing race). In Chromium against `wrangler dev`, through a temporary table, entity and
  screen removed before the commit: two adds and a rename made offline show as pending and sit
  in IndexedDB (2 outbox entries); on reconnect they sync (2 rows, empty outbox); a second
  browser signed in as the same user sees them; a delete there reaches the first on its next
  sync; signing out empties the store and the next user's store is theirs; no console errors.
- **Not verified:** Android and native iOS (the SQLite store, `expo-crypto` ids, the cookie on
  sync requests); the iPhone home-screen app (IndexedDB is expected to work there, not tried);
  Hyperdrive and Neon with repeatable-read transactions.
- **Must not be tidied up:** the `sync_state` row lock in `takeChangeNumbers` (without it a pull
  can skip a change); the repeatable-read option in `pullChanges`; `guarded()` storage in the
  engine (a sync still running after sign-out would refill the cleared store); the cached rows in
  `SyncEngine.rows()`.

### 2026-11-29 — Main's history rewritten (no version bump; main at `03dd9c6`)

- **Decided by Nikola, 2026-11-29**, after PR #4 merged ("toggle the ruleset"). This reverses his
  earlier choice the same day to leave main's history as it was.
- Every commit on main is now authored and committed by
  `nstefan55 <121696125+nstefan55@users.noreply.github.com>` with a `Signed-off-by` line. The
  `Co-Authored-By` and `Claude-Session` trailers and the `claude/…` branch names in merge subjects
  are gone, and original dates are kept. File contents are byte-for-byte the same as before.
  The one exception is `.gitleaksignore`, whose fingerprint now names `000ef95` (was `b6fefbf`).
- The force-push ran from Nikola's PC, with the "main" ruleset (which blocks non-fast-forward
  pushes) switched off for the push and then back on. Backups of the old main were kept on that PC.
- Hashes in this file were updated to the new commits. The merges are PR #1 `692b5c2` (was
  `9225be2`), PR #3 `24d99ac` (was `116c86b`) and PR #4 `af2f480` (was `ca6b43c`). CI passed on
  the new main. The stale `claude/project-thread-uq1f8q` branch was deleted.
- Afterwards, from Nikola's PC: the local folder was reset to the new main, and the
  `20261129164634_sync_state` migration was applied to the Neon **dev** branch only (production
  untouched). `/health` and `/api/v1/sync` (401 signed out) answered against it.
- **Trap:** GitHub keeps the old commits on the merged pull requests #1 to #4, so the old authors
  are still visible there. Any clone made before the rewrite must be reset to the new main
  (`git fetch origin && git reset --hard origin/main` on a clean tree). Merging an old branch
  would bring the old history back.

### 2026-11-29 — iPhone home-screen app (branch `claude/project-thread-bin3jr`, **v0.7.0**)

- Spec: inline (decisions log "iOS launches as a home-screen web app"; implementation plan Phase 1
  "works on all three platforms"; design system §15), no file. Dev doc:
  `docs/2026-11-29/iphone-home-screen-app.md`.
- **Decisions:** Nikola asked to "Continue" Phase 1; the home-screen web app is how iOS launches
  (his decision, 2026-11-29), and nothing yet made the web app installable or able to open
  offline. Taken by recommendation, not by the owner: a hand-written service worker (about 30
  lines) instead of Workbox, so no new dependency and nothing to keep in step with Expo; it is
  written by `scripts/build-sw.mjs` after `expo export`, so the dev server never registers one;
  no `skipWaiting` (a new version takes over on the next launch, because route chunks load lazily
  and a page running old code would ask for files the new cache lacks); the status bar style is
  `default` (dark text on Stone, light on Night) rather than `black-translucent`; font weights are
  imported one by one, which cut the export from 14 MB / 84 files to 6.3 MB / 56 files; on the web
  only the user id and session expiry are remembered in `localStorage`, never the token;
  `app.json`'s `web.themeColor` was removed because `public/index.html` now sets `theme-color`
  per colour scheme.
- **Found while building, not by tests:** opening the app with the API unreachable was read as
  "signed out". BetterAuth's `useSession()` returns no data and an `error` then; the root layout
  showed sign-in and `SyncProvider` cleared the device store, unsent changes included. That would
  have hit every offline launch of the installed app. Now "no data and an error" is unknown:
  `_layout.tsx` falls back to the remembered user on the web, and `SyncProvider` takes
  `signedOut`, true only when the server has said nobody is signed in, and leaves the store alone
  while the session is unknown.
- **Traps:** Cloudflare Pages and `wrangler pages dev` answer `/index.html` with a 308 to `/`, and a
  redirected response can't answer a navigation, so the precache lists `/`. `public/assets/` is
  reserved by Expo, so the icons are in `public/icons/`. The package index of
  `@expo-google-fonts/*` pulls in every weight. Two `wrangler` processes at once need different
  `--inspector-port`s.
- Verified: lint and type check clean; 46 domain and 34 API tests pass (against a real Postgres
  16; no new unit tests, as the change is in the app, which has none); `pnpm build` passes.
  Chromium at 390 px against `wrangler pages dev dist` and `wrangler dev`: Chrome's manifest report
  and installability check have no errors; the service worker activates, controls the page and
  holds 54 files; the head has `viewport-fit=cover`, both theme colours, the home-screen tags and
  the 180 px touch icon; the remembered session holds no token. With both servers stopped and the
  browser offline: the app opens signed in on the dashboard with the offline banner, all seven
  fonts load, the device store keeps its owner, and `/settings/profile` opens. After sign-out the
  memory and the store are empty and an offline launch shows sign-in. A new build installs and
  waits while a page is open; after a relaunch only the new cache is left. **Mutation check:**
  without the store guard in `SyncProvider`, a launch with the API down and nobody remembered
  cleared the device store; with it, the store was kept.
- **Not verified:** a real iPhone (Add to Home Screen, the `default` status bar in light and dark,
  the home-indicator inset, IndexedDB and the service worker in a home-screen app) — Nikola
  checks it; Android's install prompt on a phone; a Cloudflare Pages deploy (no preview address
  yet). Signing out while offline does nothing until the app is back online, and the More
  screen's email line is blank offline.
- **Must not be tidied up:** the `error` check in `_layout.tsx` and the `signedOut` guard in
  `SyncProvider` (without them an offline launch clears unsent changes); `/` instead of
  `/index.html` in the precache; the per-weight font imports; the absence of `skipWaiting`.

### 2026-12-01 — Dependency audit fix (branch `claude/project-thread-bin3jr`, **v0.7.1**)

- Found by CI on PR #5, not locally: `pnpm audit --audit-level high` began failing on
  GHSA-37g9-w4hg-h9qr (published after v0.7.0 was built), a high-severity memory-exhaustion DoS
  in `ws` before 8.23.0. The only path is `@cloudflare/vitest-plugin` → `miniflare` → `ws` 8.21.0,
  which runs in the API tests and `wrangler dev`, never in the deployed Worker.
- Fixed with a pnpm override in `pnpm-workspace.yaml` limited to `ws@>=8.0.0 <8.23.0`, so the
  unaffected `ws` 7.x copies elsewhere in the tree stay as they are. Remove it once miniflare
  ships `ws` 8.23 or later.
- Verified: `pnpm audit --audit-level high` passes (2 moderate remain, below the CI threshold);
  46 domain and 34 API tests pass (the API tests run through miniflare, so they exercise the new
  `ws`); the Worker dry-run build passes (1.73 MB gzipped).

