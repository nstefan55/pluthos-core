# Coding Standards

Conventions for the Pluthos Core stack: Expo (React Native + web), Uniwind, Hono on Cloudflare
Workers, BetterAuth, Prisma 7 on PostgreSQL, Zod and Vitest, in a pnpm monorepo. The rules where a
violation is a defect are in `CLAUDE.md` → Non-negotiables; this file is how code is written.

## TypeScript

- Strict mode everywhere, plus `noUncheckedIndexedAccess`, `noUnusedLocals`,
  `noUnusedParameters` and `verbatimModuleSyntax` (`tsconfig.base.json`). The app extends
  `expo/tsconfig.base` with strict on.
- No `any`. Use `unknown` and narrow, or a Zod schema at a boundary.
- Interfaces for component props, API payloads and data models; inference for the obvious.
- `import type` for type-only imports.

## Monorepo

| Package | May import | Never imports |
| ------- | ---------- | ------------- |
| `packages/domain` | `zod` only | React, React Native, Prisma, Hono, anything platform-specific |
| `packages/design` | nothing | — (generated; edit `context/design/system/tools/build_tokens.py`) |
| `apps/api` | `@pluthos/domain` | React, `apps/mobile` |
| `apps/mobile` | `@pluthos/domain`, `@pluthos/design` | `apps/api` (talk to it over HTTP) |
| `apps/landing` | `@pluthos/design` (build time) | everything else |

Add dependencies to the package that uses them, never the root. In `apps/mobile`, prefer
`npx expo install <pkg>` so the version matches the Expo SDK.

## React and Expo

- Function components and hooks only. One job per component; reusable logic in a custom hook.
- Routes live in `apps/mobile/src/app/` (Expo Router); everything else lives outside it.
- Signed-in and signed-out screens are separated with `Stack.Protected` in the root layout, not
  with redirects inside screens.
- One component serves phone, tablet and web; layouts differ by breakpoint, never by feature.
- Every pressable has `accessibilityRole` and a label when it has no visible text. Icon-only
  buttons always carry `accessibilityLabel`.
- The React Compiler is on: do not hand-write `useMemo`/`useCallback` unless profiling asks for it.

## Styling (Uniwind)

- Uniwind classes (`className`) for all styling. No `StyleSheet.create`, no inline `style` except
  for values computed at runtime (safe-area insets, animated values).
- Colours by role only: `bg-surface`, `text-muted`, `border-strong`, `bg-status-warning-bg`.
  Never a hex value and never a palette step. Where a raw value is needed (icons, SVG, native
  props), read it with `useCSSVariable("--color-…")` or from `@pluthos/design/theme`.
- Radii from the tokens: `rounded-xs` … `rounded-xl`, `rounded-full`. Spacing on the 4 px scale
  (`p-4` = 16 px).
- Font sizes follow the type scale (design system §5.2) in `rem`, never `px`:
  `text-[0.8125rem]` for caption, not `text-[13px]`. A px value opts out of the user's text size.
- Fonts by role: `font-heading` (Manrope 800) for titles, `font-sans*` (Inter) for text and every
  amount, `font-mono` for rates, IDs and timestamps. Amounts use `tabular-nums`.
- Status never by colour alone: pair it with an icon, a sign (▲ ▼ and a true minus) or a label.
- Do not create `tailwind.config.*`. The theme is generated into
  `packages/design/src/uniwind-theme.css` by `pnpm --filter @pluthos/design build`.

## API (Hono on Workers)

- Routes in `apps/api/src/app.ts` for now; split into `src/routes/<feature>.ts` once a feature has
  more than a handful.
- Every route that touches user data: session from BetterAuth → validate input with Zod → query
  scoped to `session.user.id` → JSON response. Return `400` for invalid input, `401` without a
  session, `404` for something the user may not see (never `403`, which confirms it exists).
- Errors never echo internals: the global `onError` logs and returns
  `{ "error": "Something went wrong" }`. Expected errors return `{ "error": "<plain words>" }`.
- Per-request objects (Prisma client, auth instance) are created inside the handler from
  `c.env`; Workers have no process-wide env.
- Respect the Worker limits: keep the bundle under 3 MB gzipped (`pnpm --filter @pluthos/api
  build` prints the size) and keep CPU work per request small.

## Database (Prisma)

- Schema in `apps/api/prisma/schema.prisma`; tables and columns are `snake_case` through `@map`,
  models are `PascalCase`. IDs are UUIDv7 strings: from the server, except synced rows, which get
  theirs on the device that makes them.
- Every change is a migration: `pnpm --filter @pluthos/api db:migrate` locally, `db:deploy` in
  CI and production. Check `db:status` before committing.
- Production runs migrations as a deliberate step before a deploy, never inside the build.
- Money columns: `BigInt` minor units plus a `currency` column. Prices, quantities and rates:
  `Decimal`. Never `Float` for anything financial.
- BetterAuth owns `user`, `session`, `sign_in_method` (its "account"), `verification` and
  `two_factor`. Change them only with BetterAuth's schema for the pinned version.

## Data in the app

- Synced data (wallets, transactions and the rest from Phase 2) is read with `useSyncedRows(entity)`
  and written through `useSync().engine`, never fetched directly, so it works offline.
- Talk to the API with `fetch` through a small typed client per feature; validate responses with
  the shared Zod schema from `@pluthos/domain` where one exists.
- Money crosses the wire as `{ amount: "<integer string>", currency: "EUR" }` (`moneySchema`),
  because JSON has no bigint.
- Format numbers and dates with `Intl` and the profile's locale; never build money strings by hand.

## Error handling

- Show errors in plain words next to what failed, with a way forward (design system §8.3). Map
  BetterAuth codes through `src/lib/auth-errors.ts`.
- No bare error codes on screen, and no `console.log` of user data or secrets.

## Unit testing

- Runner: Vitest. `packages/domain` runs in Node; `apps/api` runs inside workerd through
  `@cloudflare/vitest-plugin`, so tests see the same runtime as production.
- Test the domain package and the API (utilities and routes). No component unit tests: the
  browser and end-to-end checks cover UI.
- Colocate tests: `src/lib/foo.ts` → `src/lib/foo.test.ts` (`.test.ts` only).
- API tests that need a database use a real PostgreSQL through `TEST_DATABASE_URL` and skip
  without it; CI always sets it. Never point it at a shared or production database.
- Run lint, the type checker and the tests before every commit. Vitest strips types and cannot
  catch a broken build.

## Code quality

- No commented-out code, no unused imports or variables (the compiler enforces it).
- Functions under about 50 lines.
- One derivation, many screens: a number shown in two places has exactly one implementation,
  in `packages/domain`.
- New source files start with `// SPDX-License-Identifier: AGPL-3.0-only`.
- Comments say why, not what.
