# RE brief: zazencodes "Software Factory for Claude Code"

**Date:** 2026-10-20 · **Slug:** software-factory-claude-code · **Purpose:** build our own version,
merged with the existing workflow, as `/feature-workflow`

## 1. Target

- **Identity:** `github.com/zazencodes/zazencodes-season-3`, path `src/software-factory-claude-code/`,
  commit `555467c`. It is 27 files: 1 skill, 7 agents, 2 example jobs, a backlog, an HTML dashboard,
  a README and `BUILD_PROMPT.md`.
- **Access used:** a public repository, read through a shallow, sparse git clone.
- **Method:** this is a complete source repository, so the REA skill's routing rule applies: *"For
  ordinary analysis of a complete source repository, use normal repository tools and do not run REA
  readiness or provider commands."* No binary or runtime analysis was needed. What did apply was
  REA's staged investigation discipline: a question checklist, a findings ledger, and every finding
  labelled observed, inferred or unknown.
- **Runtime observation:** none. Nothing was executed.
- **Licence:** the repository has **no licence file**, so all rights are reserved by default.
  Clean-room rule: our files restate the *ideas* in our own words. No file, prompt text or
  dashboard code was copied.

## 2. Question checklist

| # | Question | Status |
| --- | --- | --- |
| Q1 | What are the stages, and who does each one? | answered |
| Q2 | How do agents share context, and who writes what? | answered |
| Q3 | How does the loop decide pass, fail, retry or stop? | answered |
| Q4 | How are parallel jobs isolated? | answered |
| Q5 | How does a human stay in control? | answered |
| Q6 | What is project-specific, and where does it live? | answered |
| Q7 | How is progress made visible? | answered |
| Q8 | What does it do *not* cover that our workflow already does? | answered (inference, §4) |

## 3. Findings ledger

| # | Finding | Type | Evidence |
| --- | --- | --- | --- |
| F1 | **One orchestrator.** The session that runs `/factory` spawns every agent and is the only writer of `job.json`. It never writes code, specs, reviews or decisions. | observed | `.claude/skills/factory/SKILL.md` §intro |
| F2 | **Seven agents in one loop:** spec-writer (opus) → builder (opus) → 4 reviewers (security opus; ux, ui and code sonnet) → approver (opus). | observed | SKILL.md step table; agent frontmatter |
| F3 | **Context comes from files, not the conversation.** Each agent writes exactly one file. | observed | every agent's opening paragraph; README "How it works" |
| F4 | **Machine-readable first lines:** `STATUS: READY` or `BLOCKED` (build), `VERDICT: PASS` or `CHANGES` (reviews), `APPROVE` or `ESCALATE` (decision). The orchestrator reads only line 1. | observed | SKILL.md "Build check", "Review round N", "Approve" |
| F5 | **The four reviewers run in parallel**, spawned in one message. WAIT FOR ALL: a round ends only when all four files exist, and the builder is never resumed mid-round. | observed | SKILL.md "Review round N" steps 2–3 |
| F6 | **The same builder is resumed** across rounds (named `builder-<job-id>`, via SendMessage). This is capped at `MAX_RESUMES = 2`, so 3 rounds at most. When rounds run out, the orchestrator writes ESCALATE itself. | observed | SKILL.md |
| F7 | **Each job gets its own git worktree** (`../<repo>-factory/<job-id>`) on `factory/<job-id>`, plus its own ports (`5100 + 10n` and up) and browser sessions. Job ids are claimed atomically with `mkdir`. | observed | SKILL.md "Parallel jobs", step 1, "Prompts" |
| F8 | **APPROVE means a local `git merge --no-ff` into `main`**, with no human involved and no push. ESCALATE goes to `needs-human`. `/factory approve` and `/factory rework` are the human's levers. | observed | SKILL.md "Merge", approver.md |
| F9 | **The approver's escalation list:** money, auth or identity, deploy/CI/hosting/build scripts, schema migrations, email, production data, new dependencies, and spec assumptions that are really product decisions. | observed | approver.md "Decide" |
| F10 | **Nothing project-specific lives in the agents.** Everything comes from `AGENTS.md` or `CLAUDE.md`: setup, dev server, validation, conventions. | observed | README "Use it in your repo" step 4; every agent's "Read first" |
| F11 | **Specs carry testable acceptance criteria**, each with its own verification method, plus Out of scope and Assumptions. `build.md` records evidence per criterion. | observed | spec-writer.md, builder.md, example job 001 |
| F12 | **Visibility comes from a polling HTML dashboard** (`python3 -m http.server`) that reads `jobs/*/job.json` and the first lines of the review files. | observed | dashboard.html lines 268–597; README |
| F13 | **A backlog queue** is claimed with a single Edit of one line (`- [ ]` → `- [x] … → claimed`). | observed | SKILL.md "/factory next" |
| F14 | **Assumptions are surfaced only at the end,** by the approver, *after* a full build and review. A wrong assumption wastes a whole run. | inferred | spec-writer.md "Assumptions"; approver.md last bullet |
| F15 | **No research step.** It starts from a one-line request and has no route from an existing spec or a research document. | observed | SKILL.md commands |
| F16 | **No PR, no CI, no versioning, no dev docs.** It merges locally and never pushes. Nothing records project history after the merge. | observed | SKILL.md "Merge" ("Never push") |
| F17 | **Every agent starts its own dev server** on its own port. That works for a light Vite app. A heavy Next.js dev server would need about three servers per job. | inferred | builder, ux and ui agents "Look at it"; example jobs use Vite |
| F18 | **Security runs on opus; code, ux and ui on sonnet.** The intent is cost against depth. | observed / inferred | frontmatter |
| U1 | How it behaves on Windows (Git Bash, paths with spaces): never tested by the author as far as the repo shows. | unknown | the example worktree paths are macOS |

## 4. Feature anatomy

- **Flow:** request → claim id → worktree → spec → build → review round(s) → approve → merge or
  needs-human.
- **State:** one `job.json` per job (stage, round, current-round verdicts), plus the job's markdown
  files. Each round has its own folder.
- **Interfaces:** `/factory <feature> | next | approve <id> | rework <id> <note>`.
- **Rules:** one writer per file; first-line protocols; WAIT FOR ALL; capped resumes; agents never
  touch the main checkout.
- **Non-functional:** parallel by worktree. The design trades cost (seven agents a job) for review
  depth.

## 5. Limits

- Static reading only. The loop was not run.
- The dashboard was read only for how it discovers jobs, not reviewed as UI.

## 6. Questions for /research

1. Which factory mechanisms carry over unchanged, and which conflict with our PR + CI + human-merge
   flow?
2. Where do our research step, `/feature start` decisions, invariants, versioning and dev docs fit
   into the loop?
3. How do worktrees work with a Next.js + Prisma + Neon app: env files, the shared dev database,
   BetterAuth origins on non-default ports, and dev-server weight?
4. How should the existing `pr-reviewer`, `auth-auditor` and `ui-reviewer` knowledge feed the
   review lenses without being duplicated?
