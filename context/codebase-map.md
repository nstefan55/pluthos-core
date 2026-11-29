# Codebase Map

> Treeview of every file in the repo and what it is for. Agent-facing working map —
> read this to locate code, not to learn the product (that's `project-overview.md`).
>
> **Keep current:** when a feature adds, moves, or deletes a file, update this map in the
> same commit. Last synced: **2026-11-29** (iPhone home-screen app, v0.7.0).

---

## 1. Top level

```
pluthos-core/
├── apps/
│   ├── mobile/             Expo app: Android, iOS (home-screen web app at launch) and the web (§3)
│   ├── api/                Hono on Cloudflare Workers: auth now, every server route later (§4)
│   └── landing/            static landing page for Cloudflare Pages (§5)
├── packages/
│   ├── domain/             money maths shared by app and server (§5)
│   └── design/             design tokens as code, generated (§5)
├── context/                specs, decisions, design system, workflow (tracked in this repo)
│   └── design/system/      design-system source: tokens, logo, icons, fonts, generator scripts
├── docs/                   dev docs, one folder per date, written at feature completion
├── .github/
│   ├── workflows/ci.yml    lint, typecheck, tests with Postgres, builds, migration check,
│   │                       gitleaks, pnpm audit
│   ├── CONTRIBUTING.md     setup, DCO sign-off, ground rules
│   └── dco.yml             DCO app config (the app itself is installed on GitHub)
├── .claude/                Claude Code skills and agents (the /feature workflow)
├── CLAUDE.md · AGENTS.md   project instructions (AGENTS.md points to CLAUDE.md)
├── .gitleaksignore         verified gitleaks false positives in history, by fingerprint
├── LICENSE                 AGPL-3.0 text
├── LICENSE-EXCEPTION       additional permission for app-store distribution (draft, not lawyer-reviewed)
├── README.md               public readme
├── package.json            v0.7.0 · workspace scripts: dev:mobile · dev:web · dev:api · build ·
│                           typecheck · test · lint
├── pnpm-workspace.yaml     workspace globs, allowed install scripts, security overrides (dated)
├── tsconfig.base.json      strict TS settings shared by domain and api
├── .npmrc                  node-linker=hoisted (Expo and Metro need a flat node_modules)
└── .nvmrc                  Node 22, the version CI runs on
```

**Not in git:** `node_modules/`, `dist/`, `.expo/`, `.wrangler/`, `apps/api/src/generated/`
(Prisma client, made on install), `.env`, `apps/api/.dev.vars` (local secrets).

---

## 2. Routing / entrypoints

**App** (`apps/mobile/src/app/`, Expo Router). The root layout guards with `Stack.Protected`:
signed-out users can only reach `(auth)`, signed-in users only `(tabs)`, `quick-add` and `settings`.
The whole stack sits inside `AppShell`, which adds the side rail (Medium) or sidebar (Expanded and
up) beside it for signed-in users; on phones the tab bar inside `(tabs)` is the navigation.

| Route | File | Access |
| ----- | ---- | ------ |
| `/` (signed out) | `(auth)/index.tsx` — sign in; goes to `/two-factor` when the account has 2FA | public |
| `/sign-up` | `(auth)/sign-up.tsx` — create an account (12-character minimum) | public |
| `/two-factor` | `(auth)/two-factor.tsx` — TOTP or backup code | public (mid-sign-in) |
| `/` (signed in) | `(tabs)/index.tsx` — Dashboard: Safe-to-Spend hero (empty), empty state | signed in |
| `/expenses` · `/budget` · `/portfolio` | `(tabs)/*.tsx` — empty states for now | signed in |
| `/more` | `(tabs)/more.tsx` — Settings rows (Profile, Security) and sign out | signed in |
| `/quick-add` | `quick-add.tsx` — form sheet from the tab bar "+"; placeholder until Phase 2 | signed in |
| `/settings/profile` | `settings/profile.tsx` — name, base currency, region, live preview (F-SEC-01) | signed in |
| `/settings/security` | `settings/security.tsx` — two-factor status, password link, signed-in devices (F-SEC-02) | signed in |
| `/settings/two-factor` | `settings/two-factor.tsx` — `?mode=on` (password → QR and key → code → backup codes), `off`, `codes` | signed in |
| `/settings/password` | `settings/password.tsx` — change password; signs out every other device | signed in |

**API** (`apps/api`, served on `http://localhost:8787` in dev).

| Method + path | What | Access |
| ------------- | ---- | ------ |
| `GET /health` | `{ ok: true }` | public |
| `GET /api/v1/sync?checkpoint=N` | Every change to the user's synced rows after change number N, oldest first, paged (`more`) | session; scoped to its user |
| `POST /api/v1/batch/:entity` | `{ add, update, delete }` for one synced entity → `{ id2etag, id2error }` | session; JSON only; trusted `Origin` when present; scoped to its user |
| `GET/POST /api/auth/*` | BetterAuth: sign-up, sign-in, session, sign-out, 2FA (enable, verify, disable, backup codes), `update-user` (name, `baseCurrency`, `locale`), `change-password`, `list-sessions`, `revoke-session(s)`, email verification, password reset | public; CSRF-checked against `TRUSTED_ORIGINS`; user routes need a session and act only on its user |
| anything else | `404 { error: "Not found" }` | — |

**Landing** (`apps/landing`): `/` only, static.

---

## 3. App (`apps/mobile/src`)

| File | Purpose |
| ---- | ------- |
| `app/_layout.tsx` | Loads fonts (one import per weight), reads the session, splash screen, `SyncProvider` for the signed-in user, `Stack.Protected` guards inside `AppShell`. Hides the app only until the first session load: BetterAuth sets `isPending` again on every signed-out refetch, and unmounting then resets navigation. A session that can't be checked (an `error`, no data) is unknown, not signed out: on the web it falls back to `lastSessionUserId()` |
| `app/(auth)/_layout.tsx` | Stack for the signed-out screens |
| `app/(tabs)/_layout.tsx` | `Tabs` (from `expo-router/js-tabs`) with the custom tab bar |
| `app/settings/_layout.tsx` | Stack for the settings screens (pushed over the tabs) |
| `app/settings/*.tsx` | Profile, Security, Two-factor, Password (see §2) |
| `components/screen.tsx` | Page frame: top bar (search; plus "Add transaction" on desktop), offline banner, optional back link (`back` prop), title (32 px on desktop), safe-area padding, room for the tab bar on phones; a `detail` prop opens as the inspector on desktop and a bottom sheet elsewhere |
| `components/app-shell.tsx` | Navigation by window class beside the root stack: nothing on phones, `SideRail` on Medium, `Sidebar` (collapsible to the rail) on Expanded and Wide; keeps the tab under a sheet marked |
| `components/side-rail.tsx` | 72 px rail: quick-add "+" at the top (or "Expand sidebar" when it is the collapsed desktop sidebar), the five tabs |
| `components/sidebar.tsx` | 264 px desktop sidebar: wordmark, collapse button, the four main tabs, the More group (Settings) |
| `components/tab-bar.tsx` | `TABS` (name, label, icon, href), `tabForPath()`, and the floating glass tab bar with the quick-add "+" at its right end; renders only on phones |
| `components/auth-frame.tsx` | Centered column with the wordmark for the auth screens |
| `components/button.tsx` | Primary / secondary / text button (48 px; text 44 px hit area), optional leading icon, loading and disabled states as `aria-*` |
| `components/section.tsx` | Section title, optional description, and a card of rows with inset dividers |
| `components/list-row.tsx` | List row: icon circle, title, subtitle, trailing slot, chevron when pressable |
| `components/choice-list.tsx` | Radio group as rows; the chosen row has a check icon and bolder label (`aria-checked`) |
| `components/status-pill.tsx` | Status pill: positive · neutral · warning · negative · info, always with an icon; `STATUS_TONES` (tint, text, icon per tone) shared with the banner |
| `components/banner.tsx` | Strip in a status tone: icon, one sentence, optional action; `role="status"` |
| `components/detail.tsx` | `Detail` (title, content, onClose) and the header row the sheet and inspector share |
| `components/bottom-sheet.tsx` | Modal sheet over a scrim: grabber, header, scrolling content; closes on scrim, X, drag down, Escape, Android back |
| `components/inspector.tsx` | 360 px right pane with the same header and content, for Expanded and Wide |
| `components/qr-code.tsx` | QR code as one SVG path (`qrcode` + `react-native-svg`), always dark on light |
| `components/text-field.tsx` | Labelled input; error shown as icon + text, `aria-*` wired |
| `components/empty-state.tsx` | Icon, one sentence, one action |
| `components/icon.tsx` | The one place icons get size, token colour and the filled state (D3) |
| `components/wordmark.tsx` | The pluthos wordmark as SVG in `text.primary` |
| `lib/auth-client.ts` | BetterAuth client (Expo plugin, SecureStore on native, 2FA, `baseCurrency` and `locale` user fields) |
| `lib/auth-errors.ts` | BetterAuth error codes → plain-language messages |
| `lib/config.ts` | `API_URL` from `EXPO_PUBLIC_API_URL` |
| `lib/device-name.ts` | `deviceName(userAgent)` — "Chrome on Windows", "Pluthos app" for the devices list |
| `lib/sync/sync-provider.tsx` | `SyncProvider` (opens the device store and `SyncEngine` for the user; syncs on start, reconnect, foreground, 1 s after a local write, every 5 min; clears the store only when `signedOut`, never while the session is unknown), `useSync()`, `useSyncedRows(entity)` |
| `lib/sync/device-store.ts` · `.web.ts` | `openDeviceStore()` — SQLite (`expo-sqlite`) on iOS and Android, IndexedDB on the web (memory if it can't open); remembers its owner |
| `lib/sync/transport.ts` | `syncTransport` (fetch, cookie from secure storage on native), `SyncHttpError` |
| `lib/sync/types.ts` | `DeviceStore` |
| `lib/last-session.ts` | Web only: `rememberSession`, `forgetSession`, `lastSessionUserId()` — the last signed-in user id and session expiry in `localStorage` (never the token), so the installed app opens signed in offline |
| `lib/layout.ts` | `layoutClass(width)`, `useLayoutClass()` — compact · medium · expanded · wide from `breakpoint` in `@pluthos/design/theme` |
| `global.css` | Tailwind + Uniwind + the generated theme |
| `uniwind-types.d.ts` | Generated by Uniwind's Metro plugin; committed because `tsc` needs it |
| `css.d.ts` | Lets TypeScript import `.css` |

Config: `app.json` (name, scheme `pluthos`, icons, splash, web output `single`, typed routes,
React Compiler), `metro.config.js` (Uniwind), `eslint.config.js` (`eslint-config-expo`),
`.env.example`, `AGENTS.md` (Expo rules).

Web build (installable home-screen app):

| File | Purpose |
| ---- | ------- |
| `public/index.html` | HTML template for `web.output: "single"`: manifest link, apple-touch-icon, home-screen meta tags, `theme-color` light and dark, `viewport-fit=cover`, page background |
| `public/manifest.json` | Web manifest: names, standalone, start URL and scope `/`, colours, 192 / 512 / maskable icons |
| `public/apple-touch-icon.png` · `public/icons/*.png` | Copies of `context/design/system/assets/app-icons/web/` (`public/assets/` is reserved by Expo) |
| `web/service-worker.js` | Service worker template: precache per version, pages network-first with the cached `/` offline, files cache-first, the API never cached, old caches deleted on activate, no `skipWaiting` |
| `scripts/build-sw.mjs` | After `expo export`: writes `dist/sw.js` (file list, content version) and adds the registration to `dist/index.html`. The dev server never registers a worker |

---

## 4. API (`apps/api`)

Shared contract for future routes: session from BetterAuth → Zod validation → query scoped to
`session.user.id` → JSON. Errors go through `onError`, which never leaks internals.

| File | Exports / purpose |
| ---- | ----------------- |
| `src/index.ts` | Worker entry: default-exports the Hono app |
| `src/app.ts` | `createApp({ syncEntities, pullLimit })` and `app` (CORS for `/api/*`, `/health`, `/api/auth/*`, the session and origin check for `/api/v1/*`, the sync routes, 404, `onError`), `trustedOrigins()` |
| `src/env.ts` | `Env` (bindings and secrets), `connectionString()` (Hyperdrive first, then `DATABASE_URL`) |
| `src/lib/auth.ts` | `createAuth()` — BetterAuth with Prisma, `two_factor`, Expo plugin, UUIDv7 ids, `sign_in_method` table, `user.additionalFields` `baseCurrency` and `locale` validated by the `@pluthos/domain` schemas |
| `src/lib/db.ts` | `createPrisma()` — Prisma client over `@prisma/adapter-pg`, one per request |
| `src/lib/email.ts` | `createEmailSender()` — Resend over `fetch`; logs to the console when no key |
| `src/lib/envelope.ts` | `importKek`, `encryptField`, `decryptField`, `DecryptionError` — AES-256-GCM per value, key wrapped by the KEK, bound to a context string |
| `src/sync/entity.ts` | `SyncEntity` (table, columns, field schema), `defineEntity()` (checks names, which are written into SQL) |
| `src/sync/entities.ts` | `SYNC_ENTITIES` — the registry; empty until Phase 2 |
| `src/sync/store.ts` | The SQL every entity shares: `changesSince`, `findOwn`, `insertRow`, `updateRow`, `deleteRow` (tombstone), `takeChangeNumbers` (per-user counter, row lock), `currentCounter`; always scoped to the owner |
| `src/sync/sync.ts` | `pullChanges()` (one repeatable-read snapshot across tables), `applyBatch()` (one transaction, per-item errors) |
| `src/sync/routes.ts` | `syncRoutes(entities, pullLimit)` — `GET /sync`, `POST /batch/:entity` (512 KB limit) |
| `src/sync/sync.test.ts` | (with `TEST_DATABASE_URL`, on a table the test makes) session, origin, validation, conflicts, retried adds, owner isolation, paging, concurrent batches, two devices through `SyncEngine` |
| `src/app.test.ts` | Health, 404, and (with `TEST_DATABASE_URL`) sign-up, sign-in, session, sign-out, CSRF |
| `src/lib/envelope.test.ts` | Round trip, wrong context, tampering, key rotation |
| `src/lib/auth.test.ts` | (with `TEST_DATABASE_URL`) profile fields and their validation, two-factor enrol / sign-in / backup code / disable, password change, sessions scoped to their user |
| `vitest.config.ts` | Tests run inside workerd (`@cloudflare/vitest-plugin`) |
| `wrangler.jsonc` | Worker name, `nodejs_compat`, compatibility date; Hyperdrive binding commented out until Neon exists |
| `prisma.config.ts` | Schema and migrations paths; `DATABASE_URL` from the environment |
| `.dev.vars.example` | Local secrets template (copy to `.dev.vars`) |

---

## 5. Packages and the landing page

**`packages/domain`** — pure TypeScript, safe to import anywhere (app, server, tests).

| File | Exports |
| ---- | ------- |
| `src/money/currency.ts` | `CurrencyCode`, `currencyCode()`, `currencyCodeSchema`, `minorUnitDigits()` |
| `src/money/decimal.ts` | `Decimal`, `parseDecimal()`, `pow10()`, `divideHalfEven()` |
| `src/money/money.ts` | `Money`, `money()`, `zero()`, `add/subtract/negate/sum`, `compare/isZero/isNegative`, `fromMajor()`, `toMajorString()`, `convert()` (half to even), `allocate()` (largest remainder), `moneySchema`, `toJson()`, `CurrencyMismatchError` |
| `src/money/money.test.ts` | 21 tests |
| `src/money/format.ts` | `formatMoney(money, locale)` — `Intl.NumberFormat` fed the decimal string, never a float |
| `src/money/format.test.ts` | 4 tests: locales, zero- and three-digit currencies, amounts past 2^53 |
| `src/profile/profile.ts` | `BASE_CURRENCIES`, `SUPPORTED_LOCALES`, defaults (EUR, `hr-HR`), `baseCurrencySchema`, `localeSchema`, `matchLocale()` (exact tag → same language → `hr-HR`) |
| `src/profile/profile.test.ts` | 7 tests |
| `src/sync/protocol.ts` | `uuidV7Schema`, `checkpointSchema`, `etagSchema`, `syncRowSchema`, `pullResponseSchema`, `batchRequestSchema`, `batchResponseSchema`, `syncErrorCodeSchema`, `MAX_BATCH_ITEMS`, `uuidV7()` |
| `src/sync/outbox.ts` | Client sync as pure steps: `recordAdd/Update/Delete`, `materialize` (rows with local changes laid over), `applyPull`, `takeBatches` (ordered runs per entity), `applyBatchResult` (conflict: local changed fields win), `normalize` |
| `src/sync/engine.ts` | `SyncEngine` (local writes, single-flight `sync()`, `rows()`, `subscribe()`, `close()`), `SyncStorage`, `SyncTransport`, `memoryStorage()` |
| `src/sync/engine.test.ts` | 14 tests against `test-server.ts`, an in-memory server that follows the protocol |

**`packages/design`** — generated; never edit `src/` by hand.

| File | Purpose |
| ---- | ------- |
| `scripts/build.mjs` | Copies `tokens.css` and `theme.ts` from `context/design/system/tokens/` and derives `uniwind-theme.css` (colours, fonts, radii, and the breakpoints `md` 600 · `lg` 1024 · `xl` 1440 from `theme.ts`); `--check` fails CI when out of date |
| `src/theme.ts` | Raw values for code (charts, native props, fallbacks) |
| `src/tokens.css` | CSS variables, light and dark (landing page, any plain web page) |
| `src/uniwind-theme.css` | Tailwind v4 theme for Uniwind: fonts, radii, breakpoints, role colours per theme |

**`apps/landing`** — `build.mjs` assembles `dist/` from `src/index.html`, `src/styles.css`, the
tokens, Manrope and Inter (with their OFL texts), the web icons and the inline wordmark.
`pnpm --filter @pluthos/landing preview` serves it with `wrangler pages dev`.

---

## 6. Database

Schema: `apps/api/prisma/schema.prisma` (generator `prisma-client`, runtime `workerd`, output
`src/generated/prisma`). Tables are `snake_case`.

| Migration | Reason |
| --------- | ------ |
| `20261129125706_init_auth` | BetterAuth tables: `user`, `session`, `sign_in_method` (BetterAuth's "account", renamed so "account" stays free for N1), `verification`, `two_factor` (with the lockout fields BetterAuth 1.7 needs) |
| `20261129143357_profile_preferences` | `user.base_currency` (default `EUR`) and `user.locale` (default `hr-HR`) for F-SEC-01 |
| `20261129164634_sync_state` | `sync_state` — one change counter per user for the sync skeleton |

Every synced table (from Phase 2) adds `id uuid` (made on the device), `owner_id uuid`, `etag bigint` (the
change number of its last write), `deleted boolean` (tombstone), `updated_at`, and an index on `(owner_id, etag)`.

---

## 7. Commands

```
pnpm install                       # also runs prisma generate
pnpm dev:api | dev:web | dev:mobile
pnpm lint · pnpm typecheck · pnpm test · pnpm build
pnpm --filter @pluthos/mobile build                                            # web export + dist/sw.js
TEST_DATABASE_URL=postgresql://postgres@localhost:5432/pluthos_test pnpm test   # with DB tests
pnpm --filter @pluthos/api db:migrate | db:deploy | db:status
pnpm --filter @pluthos/api exec prisma generate                                # after db:migrate: Prisma 7 no longer generates on migrate
pnpm --filter @pluthos/design build                                            # regenerate tokens
pnpm --filter @pluthos/landing build
```

---

## 8. Invariants — do not break these

1. Money is `bigint` minor units plus a currency; prices, quantities and rates are decimal
   strings. Money maths exists only in `packages/domain`.
2. Schema changes are committed migrations; never `prisma db push`.
3. Every user-owned query is scoped on the server to the session user (linked profiles through
   the server-side read-only check).
4. Secrets never enter git or logs; provider keys and free-text notes are envelope-encrypted.
5. Read-only connections, no trades, no personalised advice; the AI never computes numbers itself.
6. Colours, fonts and radii come from the tokens; no state by colour alone.
7. IDs are UUIDv7. Synced rows get theirs on the device that makes them (checked by the server); every other id is made on the server.
8. `packages/design/src/*` is generated from `context/design/system/tokens/`; CI fails if they drift.
