# Pluthos Core

Pluthos Core is an all-in-one, open-source personal finance app: expenses, budgeting, investments
and net worth, for people who both budget and invest, EU first with Croatia as the home market.
One Expo codebase serves Android, the web and iOS (as a home-screen web app at launch). Two
constraints shape every decision: **simplicity** (a new user sees Dashboard, Expenses, Budget and
Portfolio, nothing more) and **near-zero running cost**, because the project is free, has no
paywall and lives on donations. The full picture lives in @context/project-overview.md; design
direction lives in @context/design-system-spec.md.

## Workflow Triggers

When I say the word combination "Start Workflow" you do the following:

- Inspect the @context/ai-interaction.md file
- Start the workflow and follow it step by step as stated in the file
- Write back the first message: "Starting your /features workflow"

## Context Files

Read the following to get the full context of the project:

- @context/codebase-map.md
- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/current-feature.md
- @context/design-system-spec.md

`codebase-map.md` is the file-by-file treeview of the codebase — check it first to locate code,
and update it in the same commit whenever a feature adds, moves, or deletes a file.

Read these when the task touches them (not loaded every session, they are long):

- `context/decisions-log.md` — every product and stack decision with its reason. **Where a spec
  and the decisions log disagree, the decisions log wins.**
- `context/implementation-plan-spec.md` — the phases and what each one delivers.
- `context/feature-spec.md` and `context/project-spec.md` — feature IDs (`F-<AREA>-<NN>`) and detail.
- `apps/mobile/AGENTS.md` — Expo-specific rules (read before touching Expo or React Native APIs).

## Stack

Expo SDK 58 (Expo Router, React Native Web) · Uniwind (Tailwind v4) over the design tokens ·
Hono on Cloudflare Workers · BetterAuth · Prisma 7 on PostgreSQL (Neon in production, through
Hyperdrive) · Zod · Vitest · pnpm workspaces · TypeScript strict everywhere.

## Non-negotiables

- **Money is never a float.** Cash amounts are `bigint` minor units plus an ISO 4217 code; prices,
  quantities and FX rates are decimal strings. All money maths lives in `packages/domain` and is
  imported by app and server alike: a number shown in two places has one implementation.
- **Never `prisma db push`.** Every schema change is a committed migration (`pnpm --filter
  @pluthos/api db:migrate`). CI fails a schema change that has no migration.
- **Every user-owned read and write is scoped on the server** to the signed-in user's id (or, for
  a linked profile, through the server-side read-only check). Never trust an id from the client.
- **Secrets are never committed or logged.** `.dev.vars` and `.env` are git-ignored; each
  deployment supplies its own provider keys. Provider keys and free-text notes are stored with
  envelope encryption (`apps/api/src/lib/envelope.ts`), never in plain text.
- **Read-only and informational.** Bank and broker connections are read-only; nothing places a
  trade; nothing gives personalised investment advice. An AI model never calculates a number
  itself — it calls engine functions and explains their output.
- **Design values come from tokens.** No hex colours, font names or magic spacing in components;
  use the Uniwind classes or `@pluthos/design/theme`. No state is shown by colour alone.
- **IDs are UUIDv7.** A synced row gets its id on the device that creates it, so it can be made
  offline; the server checks the format and refuses an id that is taken. Every other id is made
  by the server (decisions log, 2026-11-29 "Sync").

These are mirrored in `context/codebase-map.md` → Invariants.

## Neon MCP — Guardrails

- **Project**: the Pluthos Core project only (name: `Pluthos Core`, id `crimson-truth-34662595`,
  in the org "Nikola's Org", AWS Frankfurt, created 2026-11-29). The same Neon account holds
  other, unrelated projects: never touch any of them.
- **Branch**: development branches only (`dev` and per-pull-request preview branches). Never
  target the production branch (the project's default branch) for anything, including reads.
- **Read-only allowlist** (only these are ever permitted): `list_projects`, `describe_project`,
  `describe_branch`, `get_database_tables`, `describe_table_schema`, `explain_sql_statement`,
  and `run_sql` with `SELECT` or `EXPLAIN` only.
- **Never**: DDL or data changes through MCP, `get_connection_string` (it returns a secret), or
  creating and deleting branches without asking. Schema changes go through migrations.
- **Before any call**: confirm the target is the Pluthos Core project on a development branch. If
  a call would hit production or any other project, stop and ask.
