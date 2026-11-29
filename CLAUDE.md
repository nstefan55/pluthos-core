# Pluthos Core

Pluthos Core is an all-in-one, open-source investment, budgeting and personal finance app for iOS
and the Web. <!-- GUESS from the project description: refine who it serves and the one constraint
that shapes every decision. --> The full picture lives in @context/project-overview.md; design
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

<!-- Add project-specific context files here as they are written: a database schema doc, a
     domain/architecture spec, a paywall spec. Keep the list short — every file named here is
     loaded every session. -->

## Non-negotiables

<!-- The short list of things that must never happen in this codebase. Not a style guide — that
     is coding-standards.md. These are the rules where a violation is a defect, not a preference.
     Mirror them in @context/codebase-map.md → Invariants; the code-scanner agent reads that
     section and will not report anything listed there as a bug. -->

- {{e.g. Never `db push` — schema changes go through a migration}}
- {{e.g. Raw secrets are never persisted or logged, only hashed}}
- {{e.g. Every tenant-scoped query carries the tenant id in its WHERE clause}}

## {{Service}} MCP — Guardrails

<!-- TEMPLATE: one block per MCP server that can reach anything real. Delete if you have none.
     The point of this block is that an agent cannot tell your staging database from your
     production one unless you tell it. Be explicit about project names and branch names —
     "be careful with production" is not a guardrail. -->

- **Project**: `{{name}}` only. Never touch any other project.
- **Branch/environment**: `{{development}}` only. Never target `{{production}}` for anything,
  including reads.
- **Read-only allowlist** (only these are ever permitted): {{list the exact tool names}}
- **Write tools**: {{development only, SELECT/EXPLAIN only, no DDL}}. Schema changes go through
  migrations, never MCP.
- **Before any call**: confirm the target is `{{project=X, branch=Y}}`. If a tool call would hit
  production or any other project, stop and ask.
