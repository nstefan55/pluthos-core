<picture>
  <source media="(prefers-color-scheme: dark)" srcset="context/design/system/assets/social/readme-header-dark.svg">
  <img src="context/design/system/assets/social/readme-header-light.svg" alt="pluthos" width="360">
</picture>

# Pluthos Core

A free, open-source app for the whole money loop: track spending, plan a budget, follow your
investments and see your net worth, in every currency you use. One codebase for Android, iOS and
the web.

> **Status: in development.** The foundation is in place: accounts and sign-in, the app shell
> with its five tabs, shared money logic and CI. Budgets, expenses and investments come next.
> See [the implementation plan](./context/implementation-plan-spec.md).

## What it is built with

| Part | Stack |
| ---- | ----- |
| App (`apps/mobile`) | Expo SDK 58, Expo Router, React Native Web, Uniwind (Tailwind v4) |
| API (`apps/api`) | Hono on Cloudflare Workers, BetterAuth, Prisma 7, PostgreSQL |
| Shared (`packages/domain`) | Money maths in integer minor units, Zod schemas |
| Design (`packages/design`) | Tokens generated from the [design system](./context/design-system-spec.md) |
| Landing page (`apps/landing`) | Static HTML and CSS on the same tokens |

## Run it

You need Node 22, pnpm 10 (`corepack enable`) and PostgreSQL 16. The full steps are in
[CONTRIBUTING](./.github/CONTRIBUTING.md); the short version:

```bash
pnpm install
cp apps/api/.dev.vars.example apps/api/.dev.vars    # fill in the two secrets
DATABASE_URL=postgresql://postgres@localhost:5432/pluthos_dev pnpm --filter @pluthos/api db:deploy
pnpm dev:api     # http://localhost:8787
pnpm dev:web     # http://localhost:8081
```

## Contributing

Contributions are welcome. Please sign off your commits (`git commit -s`, the
[DCO](https://developercertificate.org/)) and read [CONTRIBUTING](./.github/CONTRIBUTING.md).

## Licence

[GNU AGPL-3.0](./LICENSE), with an [additional permission](./LICENSE-EXCEPTION) for distribution
through app stores. The licence covers the code, not the name "Pluthos" or its logo.

## Working on this repo with Claude Code

Project instructions live in [CLAUDE.md](./CLAUDE.md) (mirrored by [AGENTS.md](./AGENTS.md)).
Slash commands ship in `.claude/skills/` and agents in `.claude/agents/`:

| Command | What it does |
| ------- | ------------ |
| `/feature load\|start\|review\|explain\|test\|complete\|document` | Feature lifecycle, tracked in `context/current-feature.md` |
| `/fix load\|start\|review\|explain\|test\|complete\|document` | Fix lifecycle, tracked in `context/current-fix.md` |
| `/feature-workflow <request>` | Autonomous build loop: spec, build in a worktree, parallel reviews, PR |
| `/research <prompt-name>` | Research task from `context/research/` |
| `/cleanup check\|run` | Housekeeping sweep |
| `/list-components [dir]` | List project components |

The full guide to the workflow is [context/app-template-guide.md](./context/app-template-guide.md).

## Design

- Design system: [context/design-system-spec.md](./context/design-system-spec.md)
- Brand direction: https://claude.ai/artifact/JBo9JpaC9VVdZ8Rdc6gw2g
- App UI design: https://claude.ai/artifact/7jf7dTtyPJYMnyK9jeoPU2
