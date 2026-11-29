# Project foundation

**Version:** 0.2.0 · **Date:** 2026-11-29 · **Scope:** implementation plan Phase 0 checks and the
Phase 1 scaffold

This note is for anyone starting work on Pluthos Core. It explains how the repository is laid
out, how the pieces talk to each other, and the few things that are easy to break.

## The shape of the repository

```
apps/mobile     Expo app (Android, iOS, web)  ──HTTP──▶  apps/api   Hono on Cloudflare Workers
     │                                                        │
     ├── @pluthos/domain  (money maths, Zod schemas) ◀────────┤
     └── @pluthos/design  (tokens → Uniwind theme)            └── PostgreSQL (Prisma 7)
apps/landing    static page, built from @pluthos/design
```

- **One app codebase.** `apps/mobile` is the iOS, Android and web app. iOS ships first as a
  home-screen web app (the web build, added to the home screen), so there is no separate web
  project.
- **The API is the only thing that touches the database.** The app never imports from
  `apps/api`; it calls it over HTTP with the BetterAuth client.
- **Shared logic lives in packages.** Anything both sides compute, starting with money, belongs in
  `packages/domain` so a number has one implementation.

## Getting it running

See [CONTRIBUTING](../../.github/CONTRIBUTING.md) for the full steps. In short: Node 22, pnpm 10,
PostgreSQL 16; `pnpm install`; copy `apps/api/.dev.vars.example` to `.dev.vars` and fill in the
secrets; apply migrations; `pnpm dev:api` and `pnpm dev:web`.

## Authentication

- **Server:** `apps/api/src/lib/auth.ts` builds a BetterAuth instance per request with the Prisma
  adapter, email and password (12-character minimum), TOTP two-factor with backup codes, and the
  Expo plugin so native apps can sign in with their `pluthos://` scheme. IDs are UUIDv7.
- **Client:** `apps/mobile/src/lib/auth-client.ts`. On native, the session is kept in SecureStore;
  on the web it is a cookie. The root layout reads `useSession()` and shows either the `(auth)` or
  the `(tabs)` group through `Stack.Protected`, so a screen never has to check for itself.
- **Origins:** the API accepts browser requests only from `TRUSTED_ORIGINS`. Add your dev URL
  there if it is not `http://localhost:8081`.
- BetterAuth's `account` table is called `sign_in_method` here. "Account" is reserved for the
  product's own meaning (decision N1 is still open).

## Money

`@pluthos/domain` stores amounts as `bigint` minor units with an ISO 4217 code. Some currencies
have 0 or 3 decimal places; `minorUnitDigits()` knows which. Conversions take the rate as a decimal
string and round half to even. `allocate()` splits an amount by weights without losing a cent
(largest remainder). Over JSON, amounts travel as integer strings (`moneySchema`).

## Secrets at rest

`apps/api/src/lib/envelope.ts` encrypts a single field: each value gets its own random AES-256-GCM
key, which is wrapped with the deployment's key-encryption key (`ENCRYPTION_KEK`). The stored
string carries the key id, so keys can be rotated by adding a new KEK and keeping the old one for
reading. The `context` argument (for example `"connection.apiKey:<row id>"`) binds a value to its
row and column, so a copied ciphertext fails to decrypt elsewhere.

## Styling

The app uses Uniwind, which is Tailwind v4 for React Native. Colours are named by role
(`bg-surface`, `text-muted`, `bg-status-warning-bg`) and switch between light and dark
automatically. The theme is generated: `context/design/system/tools/build_tokens.py` writes the
tokens (and checks contrast), then `pnpm --filter @pluthos/design build` turns them into
`packages/design/src/uniwind-theme.css`. CI fails if the two drift.

## Tests

- `packages/domain`: plain Vitest in Node.
- `apps/api`: Vitest inside workerd, the same runtime as production. Database tests need
  `TEST_DATABASE_URL` and are skipped without it; CI runs them against a Postgres service.
- No component tests. The UI is checked in a browser.

## CI

`.github/workflows/ci.yml` runs lint, type check, migrations, tests and all builds on every push
and pull request, plus a check that a schema change carries a migration, a gitleaks secret scan
and `pnpm audit`. It does not deploy.

## Things that are easy to break

- `.npmrc` sets `node-linker=hoisted`. Metro (Expo's bundler) cannot resolve packages without it.
- `apps/mobile/src/uniwind-types.d.ts` is generated, but `tsc` needs it, so it is committed.
- `apps/api/src/generated/` is the Prisma client. It is made by `pnpm install`; never commit it.
- Expo commands behind a strict proxy need `EXPO_OFFLINE=1`.
- The Worker must stay under 3 MB gzipped for the free plan. `pnpm --filter @pluthos/api build`
  prints the size (1.64 MB today).

## Not done yet

Native builds, two-factor enrolment screens, email delivery through Resend, the Neon database and
Hyperdrive, the Q12 multi-session and N8 passkey prototypes, and a measurement of password-hashing
CPU time against the Workers free plan's 10 ms limit.
