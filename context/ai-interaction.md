# AI Interaction Guidelines

> This file is the workflow. Everything else in `context/` is reference material; this is the
> procedure. Read it before touching code.

## Communication

- Be concise and direct
- Explain non-obvious decisions briefly
- Ask before large refactors or architectural changes
- Don't add features not in the project spec
- Never delete files without clarification

## Workflow

This is the common workflow used for every single feature/fix:

1. **Document** — Document the feature in @context/current-feature.md.
2. **Branch** — Create a new branch for the feature, fix, etc.
3. **Implement** — Implement the feature/fix described in @context/current-feature.md
4. **Test** — Verify it works for real (in the browser, or by running it). Write unit tests for
   the units this project tests (see Unit Testing below). Run the test and build commands and fix
   any errors.
5. **Iterate** — Iterate and change things if needed
6. **Commit** — Only after the build passes and everything works. Bump the app version first (see
   Versioning below) so the bump lands in the final commit
7. **Merge** — Merge to main
8. **Delete Branch** — Delete the branch after merge
9. **Review** — Review AI-generated code periodically and on demand
10. **Mark as completed** in @context/current-feature.md and add to History
11. **Write inside @docs** a file aimed at developers, teams and collaborators of this project,
    named after the current feature in kebab-case
12. **Archive the spec** — Move the spec file into its `commited/` folder: features to
    `@context/features/commited/`, fixes to `@context/fixes/commited/`. A spec whose H1 or branch
    declares it a fix is archived as a fix regardless of which folder it was filed under. Nothing
    to move for an inline-description feature/fix.

Do NOT commit without permission and until the build passes. If build or tests fail, fix the
issues first.

### Why step 10 matters more than it looks

The History section of `current-feature.md` is append-only and grows into the project's memory.
It is the reason a session opened months later can reconstruct not just *what* was built but *why*
— which alternatives were rejected, which bugs were found in the browser rather than in tests,
which decisions the user made and which were defaults. Write each entry so it survives you.

A good entry records: the branch and version, the decisions taken and by whom, what was verified
and how, what was deliberately **not** done, and any trap the next person would otherwise walk into.
An entry that only lists files changed has thrown away the expensive half.

## Unit Testing

- Runner: Vitest — `packages/domain/` (Node) and `apps/api/vitest.config.ts` (inside workerd via
  `@cloudflare/vitest-plugin`)
- Scope: **the domain package (`packages/domain/src/`) and the API (`apps/api/src/`) only** — no
  component/UI tests (browser + E2E cover those)
- Colocate tests next to the source file: `src/lib/foo.ts` → `src/lib/foo.test.ts`
- Run: `pnpm test` (single run, all packages) · `pnpm --filter <package> test:watch` (watch mode)
- API database tests run against a real local PostgreSQL named in `TEST_DATABASE_URL` and are
  skipped without it: `TEST_DATABASE_URL=postgresql://postgres@localhost:5432/pluthos_test pnpm test`.
  Apply migrations to that database first (`DATABASE_URL=<same url> pnpm --filter @pluthos/api db:deploy`).
  Never point it at a shared or production database.
- Worker env vars come from `wrangler.jsonc` and the `miniflare.bindings` in the Vitest config;
  read them with `import { env } from "cloudflare:workers"`, not `process.env`

**A green test run is not evidence the build compiles.** Most runners strip types without checking
them. Run the type checker separately.

**Mutation-check anything load-bearing.** After writing a test for a guard, break the guard and
confirm a *named* test goes red. A test that cannot fail is documentation, not a gate. Beware: if
your source files are CRLF and your mutation script matches on `\n`, the edit silently never
applies — which looks exactly like "no test caught it".

## Branching

Create a new branch for every feature/fix. Name it **feature/[feature]** or **fix/[fix]**. (Cloud
sessions are given a `claude/…` branch by the harness; use that one there.)
Ask to delete the branch once merged.

## Staging

<!-- TEMPLATE: adjust to what this project keeps private. -->

Always check first. In Pluthos Core the @context folder and the .claude folder ARE tracked in this
repo (cloud sessions need them), so stage context updates (History, codebase map, archived specs)
with the feature they belong to. Do not add new markdown files at the repository root other than
README.md, CLAUDE.md and AGENTS.md.

Prefer pathspec-limited commits (`git commit -- path1 path2`) over `git add -A` when the working
tree carries unrelated work in progress.

## Commits

- Ask before committing (don't auto-commit)
- Use conventional commit messages (feat:, fix:, chore:, etc.)
- Keep commits focused (one feature/fix per commit)
- Never put AI attribution in the commit messages
- Author and sign off every commit as `nstefan55 <121696125+nstefan55@users.noreply.github.com>`
  (`git commit -s`, satisfies the DCO check). No Claude author, `Co-Authored-By` trailer or
  "Generated with" line in commits or pull request descriptions (Nikola, 2026-11-29)

## Versioning

Every feature, fix, or chore that lands on main bumps the app version (semver in package.json) as
part of its final commit. Always bump with `npm version <level> --no-git-tag-version` so
package.json and package-lock.json stay in sync — do it on the branch, before the final commit, so
the merge carries it.

The steps (Nikola, 2026-11-29): minor updates +0.0.1, major updates +0.1.0, feature updates
+1.0.0, and **the launch is 1.0.0**. So until the launch, features also take the +0.1.0 step:

| Change | Before the launch (0.x) | From the launch on |
| ------ | ----------------------- | ------------------ |
| Minor update: a fix, a chore, a small tweak | `patch` (0.7.0 → 0.7.1) | `patch` (1.2.0 → 1.2.1) |
| Major update: a big change that adds no feature, such as an SDK upgrade or a large rework | `minor` (0.7.0 → 0.8.0) | `minor` (1.2.0 → 1.3.0) |
| Feature | `minor` (0.7.0 → 0.8.0) | `major` (1.2.0 → 2.0.0) |
| The launch | `major` (→ 1.0.0) | — |

- Nothing reaches 1.0.0 before the launch, and the launch bump is the user's call.
- **fix/** and **chore/** branches are minor updates (`patch`) unless the change is a major update;
  ask if unsure.

⚠️ Read the version off `main`, not off the branch. `git diff main...HEAD -- package.json` is a
three-dot diff taken from the merge base, so it hides a bump that landed on main while your branch
was open. Two branches then bump to the same number, git sees identical changes on both sides and
reports **no conflict**, and one version silently covers two releases.

## When Stuck

- If something isn't working after 2-3 attempts, stop and explain the issue
- Don't keep trying random fixes
- Ask for clarification if requirements are unclear

## Code Changes

- Make minimal changes to accomplish the task
- Don't refactor unrelated code unless asked
- Don't add "nice to have" features
- Preserve existing patterns in the codebase

## Code Review

Review AI-generated code periodically, especially for:

- Security (auth checks, input validation)
- Performance (unnecessary re-renders, N+1 queries)
- Logic errors (edge cases)
- Patterns (matches existing codebase?)
- Use the `/security-review` command, and the `code-scanner` agent for a broad sweep
