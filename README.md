# Pluthos Core

All-in-one, open-source investment, budgeting and personal finance app for iOS and the Web.

> Status: pre-MVP. This repository currently holds the spec-driven workflow (from `app-template`)
> that the app will be built with. There is no app code yet.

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

- Brand direction: https://claude.ai/artifact/JBo9JpaC9VVdZ8Rdc6gw2g
- App UI design: https://claude.ai/artifact/7jf7dTtyPJYMnyK9jeoPU2
