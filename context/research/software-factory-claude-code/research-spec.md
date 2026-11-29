# Research spec: merging the Software Factory into our workflow as `/feature-workflow`

**Status:** Reviewed (implemented) · **Date:** 2026-10-20
**Produced by:** /reverse-engineer → research. The `/research` skill is local-only and was not
available in the session that wrote this, so the research was done directly, in this format.
**Inputs:** `re-brief.md` (this folder) · electius-app `docs/`, `.github/`, `.claude/agents/` ·
`workflow-spec.md`

## 1. Summary

The factory contributes a strong *inner loop*: an orchestrator, file-based agents, verdict lines,
parallel review lenses, bounded retries and worktree isolation. Our workflow contributes everything
*around* that loop: research, spec library, decisions at start, invariants, a version bump, a PR
with CI gates, a human merge, dev docs and history. `/feature-workflow` runs the factory's loop
between our Start and Ship phases, and replaces its local auto-merge with our PR flow. The existing
`/feature start`, `/fix start`, `/research` and `/reverse-engineer` stay as they are.

## 2. Goal

One command that takes a request or an existing spec to an open, CI-gated pull request with
review evidence. It should stop for a human only when a human is actually needed, and it should
work for electius-app and for every project made from app-template.

## 3. Merge decisions

| Area | Factory | Ours before | `/feature-workflow` | Why |
| --- | --- | --- | --- | --- |
| Orchestration | session = orchestrator, never writes work | human drives each step | **factory** | autonomy with a clear audit trail |
| Context passing | files, one writer per file | conversation + `context/` | **factory**, with `context/` as the source docs | clean contexts, reviewable artifacts |
| Entry | one-line request | `/research` → spec → `/feature start` | **both**: request, `from <spec>`, `from research:<slug>`, `--research` | keeps the research path; adds the quick path |
| Spec | acceptance criteria + assumptions | spec files with phases | **factory format** plus Open decisions, Touches, Split, and a fix variant | testable criteria; sensitive areas flagged early |
| Assumptions | surfaced by the approver at the end | decisions taken at `start` | **ours**: a Decide gate *before* building, D1, D2… binding | a wrong product guess no longer costs a whole build (F14) |
| Isolation | worktree per job, `mkdir` claim | one branch in the main checkout | **factory** worktrees, plus env-file copy and job ports | parallel jobs, and the user's checkout stays untouched |
| Branch names | `factory/<id>` | `feature/`, `fix/`, `chore/` | **ours** | `pr-hygiene` and the version rules key off the prefix |
| Build | builder commits, evidence per criterion | four local gates | **both**: evidence per criterion **and** lint, typecheck, test, build | one green bar, proven |
| Review | 4 parallel lenses, verdict line | `pr-reviewer`, `auth-auditor`, `ui-reviewer` (GitHub output) | **factory lenses** that read **our agents as checklists** | no duplicated rules, machine-readable verdicts |
| Review cost | all 4 lenses always | ui-review only when UI files change | **ours**: ux and ui are `skipped` when no UI_PATHS change | the same saving CI already makes |
| Models | security opus, the rest split | sonnet agents | **security `fable` → `opus` → `sonnet`**; spec, build and approve `opus` → `sonnet`; the rest `sonnet` | your instruction: Fable where available for security |
| Dev server | one per agent (Vite) | one at port 3000 | **one per job**, owned by the orchestrator during review | Next.js is heavy; auth origins need overriding per port |
| Retry | resume the same builder, max 2 | manual | **factory** | bounded and keeps context |
| Gate | approver auto-merges on APPROVE | human merges a PR after CI | **ours**: APPROVE → *ready* → PR; **a human merges** | merging deploys production; CI gates are binding |
| Escalation | generic list | invariants + pr-reviewer critical zones | **factory mechanism + an Electius list** (auth, money, voting integrity, schema, email, infra, legal) | tailored |
| Versioning | none | bump per branch | **ours**, bumped by the orchestrator at ship | parallel jobs don't collide during build |
| Docs | none | dev doc + History + codebase map | **ours**: `fw-doc-writer` at ship, History at `close` | keeps project memory |
| After merge | done | mark complete, document | **ours**: `/feature-workflow close` | cleans up the worktree and branch |
| PR feedback | n/a | read checks, fix, push | **merged**: `rework <id>` with no note pulls failing checks and comments | closes the loop on CI |
| Visibility | HTML dashboard | none | `/feature-workflow status` | the dashboard is unlicensed, so not copied; a status table covers it |
| Queue | `backlog.md` + `next` | `docs/post-mvp-feature-list.md` | **factory** queue in `context/backlog.md` | |

## 4. Proposed shape

**Files:**

- `.claude/skills/feature-workflow/SKILL.md`: the orchestrator.
- `.claude/skills/feature-workflow/project.md`: all project-specific settings.
- `.claude/agents/fw-{spec-writer,builder,reviewer-security,reviewer-code,reviewer-ux,reviewer-ui,approver,doc-writer}.md`.
- Job state in `context/jobs/` (gitignored). Worktrees in `../<repo>-fw/`.

## 5. Risks and constraints

- **Shared Neon dev database.** Schema-changing jobs must run one at a time; the builder reports
  BLOCKED otherwise.
- **BetterAuth trusted origins.** These are tied to `NEXT_PUBLIC_*_URL`, so DEV_START overrides
  them per port. Google OAuth works only on port 3000.
- **Dev browsing.** Some actions send real email through Resend or touch Stripe test mode, so they
  are forbidden in review browsers.
- **Shared Playwright browser.** With Playwright MCP, ux and ui share one browser per session and
  run one after the other. `agent-browser` removes this limit.
- **Version clashes.** Parallel jobs bump to the same version, so the second ship may need a
  re-bump. The orchestrator stops for a human on a `package.json` conflict.
- **Unprotected `context/`.** The committed `.gitignore` does **not** ignore `context/` (only
  `!context/*` negations exist). Job state is therefore ignored explicitly (`context/jobs/`), and
  agents stage explicit paths only.
- **Cost.** Up to 7 agent runs per round, Fable/Opus-heavy. Skipping the UI lenses and the
  3-round cap bound it.

## 6. Open questions

1. Where is the dev demo admin's sign-in written down? `project.md` SIGN_IN is marked CONFIRM.
2. Should AUTO_SHIP become `true` once the loop has proven itself on a few jobs?
3. Should the dashboard be rebuilt from scratch later as an Artifact or a local page?

## 7. Sources

`re-brief.md` F1–F18 · electius-app `docs/2026-09-04/ci-cd-pr-pipeline.md` ·
`.github/pull_request_template.md` · `.claude/agents/{pr-reviewer,auth-auditor,ui-reviewer}.md` ·
`src/lib/auth/index.ts` (trustedOrigins) · REA skill `reverse-engineer-anything` v39 (routing and
evidence rules)
