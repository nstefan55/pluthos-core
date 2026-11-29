# Contributing to Pluthos Core

Thanks for helping. Pluthos Core is free and open source, and contributions of every size are
welcome: bug reports, fixes, translations, docs and features.

## Licence of your contribution

Pluthos Core is licensed under the [GNU AGPL-3.0](../LICENSE) with an
[additional permission for app store distribution](../LICENSE-EXCEPTION). By contributing, you
license your work under the same terms. There is no CLA: you keep the copyright on what you write.

## Sign your commits (DCO)

Every commit in a pull request must carry a `Signed-off-by` line. It certifies the
[Developer Certificate of Origin 1.1](https://developercertificate.org/): that you wrote the
change, or have the right to submit it under the project's licence.

```bash
git commit -s -m "fix: round converted amounts half to even"
```

This adds `Signed-off-by: Your Name <you@example.com>`, using your git `user.name` and
`user.email`. Forgot it? `git commit --amend -s` for the last commit, or
`git rebase --signoff main` for all of them, then push again. A check on the pull request fails
until every commit is signed off.

## Run it locally

You need Node 22 (see `.nvmrc`), pnpm 10 (`corepack enable` installs the version pinned in
`package.json`) and PostgreSQL 16.

```bash
pnpm install                                   # also generates the Prisma client
createdb pluthos_dev && createdb pluthos_test

cp apps/api/.dev.vars.example apps/api/.dev.vars   # then fill in the two secrets it names
DATABASE_URL=postgresql://postgres@localhost:5432/pluthos_dev pnpm --filter @pluthos/api db:deploy

pnpm dev:api                                   # API on http://localhost:8787
pnpm dev:web                                   # app in the browser on http://localhost:8081
pnpm dev:mobile                                # Expo dev server for a phone
```

Before you open a pull request:

```bash
pnpm lint && pnpm typecheck
TEST_DATABASE_URL=postgresql://postgres@localhost:5432/pluthos_test pnpm test
pnpm build
```

The API's database tests are skipped when `TEST_DATABASE_URL` is not set; CI always runs them.

## How the code is organised

| Folder | What lives there |
| ------ | ---------------- |
| `apps/mobile` | The Expo app: iOS, Android and the web |
| `apps/api` | The server: Hono on Cloudflare Workers, BetterAuth, Prisma |
| `packages/domain` | Money maths and rules shared by app and server |
| `packages/design` | Design tokens, generated from `context/design/system/tokens` |
| `context/` | Specs, decisions and the design system |

`context/codebase-map.md` lists every file and what it does. The coding rules are in
`context/coding-standards.md`.

## Ground rules

- Money is integer minor units (`bigint`) plus a currency code. Never a float.
- Schema changes go through a Prisma migration, never `db push`.
- Secrets never go in the repository. Each deployment supplies its own provider keys.
- Use conventional commit messages (`feat:`, `fix:`, `chore:`, `docs:`).
- Keep a pull request to one change, and say how you checked it.

## Name and logo

The licence covers the code, not the name "Pluthos" or its logo. A fork that is distributed
publicly needs its own name and icon.
