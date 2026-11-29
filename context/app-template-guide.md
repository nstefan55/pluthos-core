# app-template

A spec-driven workflow for building software with an AI agent, extracted from a real project that
shipped ~40 features and ~200 commits under it.

It is **not** a code starter. There is no `package.json`, no `src/`, nothing to `npm install`.
What it gives you is the *process*: slash commands for the feature/fix lifecycle, a `context/`
folder the agent reads before it writes anything, a docs convention, and a CI gate.

---

## Why this exists

An agent with no project memory rebuilds its understanding from scratch every session. It will
re-litigate decisions you already made, re-introduce bugs you already fixed, and "tidy up" code
that looks dead but is load-bearing.

This template fixes that with one idea: **every decision gets written down at the moment it is
cheap to write down** — during the work, not after. The `History` section of
`context/current-feature.md` is where it accumulates. That file is the actual product of this
workflow; everything else is the ritual that keeps it fed.

---

## Quick start

**1. Copy it into your project**

```bash
cp -r app-template/. my-new-project/
cd my-new-project
git init
```

Copy into an existing repo instead? Everything here is additive except `.gitignore` — merge that
one by hand.

**2. Fill in the placeholders**

Every substitution point is marked `{{LIKE_THIS}}`. Find them all:

```bash
grep -rn "{{" --include="*.md" --include="*.yml" . | grep -v '\${{'
```

(The `grep -v` matters: `.github/workflows/ci.yml` uses `${{ ... }}` for GitHub Actions
expressions. Those are real syntax, not placeholders — leave them alone. There are **no**
placeholders in `ci.yml`; edit it only to match your stack, per the notes at the top of the file.)

**Fill these before your first feature** (the agent reads them every session):

| File | What it needs |
| ---- | ------------- |
| `CLAUDE.md` | Project name, the one-paragraph pitch, your non-negotiables |
| `context/project-overview.md` | The product: problem, users, flows, stack |
| `context/coding-standards.md` | **Replace wholesale if you are not on Next.js/TS/Tailwind/Prisma** |
| `context/codebase-map.md` | Can start nearly empty — but write §8 Invariants early |

These can wait: `design-system-spec.md` (fill when you start building UI),
`future-updates-spec.md` (fills itself as you defer things), `codebase-map.md` §1–7 (grows with
the code).

**3. Set up the agent**

```bash
cp .claude/settings.local.json.example .claude/settings.local.json
```

Then open the project in Claude Code and type `/feature` — if it lists the actions, the skills
loaded correctly.

**4. Run your first cycle**

```
/feature load Add user authentication with email and password
/feature start
```

---

## The workflow

Twelve steps, defined in `context/ai-interaction.md`. In practice you drive it with five commands:

```
/feature load <spec-name|inline description>   → writes goals into current-feature.md
/feature start                                 → creates feature/<name>, implements
/feature review                                → goals met? scope creep? bugs?
/feature test                                  → unit tests for the units you test
/feature document                              → dev doc into docs/YYYY-MM-DD/
/feature complete                              → version bump → commit → merge → archive → reset
```

`/fix` is the same lifecycle for defects (always a `patch` bump, and `/fix test` insists on a test
that would have failed before the fix). `/cleanup` is periodic housekeeping. `/research` answers
"what is actually true about X in this codebase" and writes a doc — no code changes.

### One full cycle, concretely

```
You:    /feature load public-results-spec
Agent:  reads context/features/public-results-spec.md, writes Goals + Notes
        into current-feature.md, sets Status: Not Started

You:    /feature start
Agent:  git checkout -b feature/public-results
        implements goal by goal

You:    /feature review
Agent:  ✅ goals 1-3 met  ⚠️ goal 4 partially  🚫 unrequested cache layer in lib/

You:    drop the cache layer, finish goal 4
Agent:  ...

You:    /feature test
Agent:  writes tests, runs them, reports counts

You:    /feature complete
Agent:  npm version minor → commit → merge to main → delete branch
        → moves the spec to context/features/commited/
        → appends a History entry → resets current-feature.md → pushes once
```

The spec moved to `commited/`. The History entry stays forever.

### Two ways to start a feature

**Inline** — `/feature load Add a dark mode toggle to settings`. Good for small, obvious work.
Nothing to archive at the end.

**From a spec file** — write `context/features/dark-mode-spec.md` (copy `_spec-template.md`), then
`/feature load dark-mode-spec`. Worth it when there are decisions to make, a schema change, or
anything you will want to reread in six months. The template's §0 ("what is true today, verified")
and §7 ("out of scope") are the two sections that most reliably prevent a wrong build.

---

## What's in here

```
.claude/skills/     /feature /fix /cleanup /research /list-components
.claude/agents/     coder · code-scanner · ui-reviewer
context/            the specs and standards the agent reads
docs/               dated dev docs, one folder per day
.github/workflows/  four CI gates, no stored secrets
CLAUDE.md           loaded every session — keep it short
```

### The `context/` files

| File | Role | Who writes it |
| ---- | ---- | ------------- |
| `ai-interaction.md` | **The workflow.** Branching, versioning, staging, commits, testing scope | You, once. Rarely changes |
| `coding-standards.md` | How code is written here | You, once. Grows slowly |
| `project-overview.md` | The **product** — problem, users, flows, stack | You |
| `codebase-map.md` | The **files** — treeview + §8 Invariants | Agent, in the same commit as each feature |
| `design-system-spec.md` | Tokens, components, a11y rules | You, as UI is built |
| `future-updates-spec.md` | Everything planned but unbuilt; known ceilings; ops items | Agent, whenever something is deferred |
| `current-feature.md` | Working state + **append-only History** | The `/feature` skill |
| `current-fix.md` | Same, for fixes | The `/fix` skill |
| `features/`, `fixes/` | Open specs → `commited/` when shipped | You write, skill archives |
| `research/` | Prompt files for `/research` | You |

### The agents

- **`coder`** — hand it a well-scoped implementation task while you keep orchestrating. It writes
  code and reports back; it does not commit, push, or make architectural calls.
- **`code-scanner`** — broad audit across security, performance, quality, refactoring. Its five
  operating rules are the valuable part, especially *report only what exists* (it will not flag
  your unbuilt features as gaps) and *respect invariants* (it reads `codebase-map.md` §8).
- **`ui-reviewer`** — Playwright-driven visual, responsive and a11y review.

Both `coder` and `code-scanner` have `{{...}}` placeholders for your stack. **Fill them** — an
agent told nothing about your conventions writes competent code that does not match your codebase.

Consider adding one project-specific auditor of your own. The source project had an
`auth-auditor` that knew its exact auth stack and wrote a graded report to a fixed path; that kind
of narrow, opinionated agent is worth far more than a generic one.

---

## The rules worth knowing before you start

**Versioning.** Every landing branch bumps semver in the same commit. Features → `minor` (major
is reserved and is your call). Fixes and chores → always `patch`. Always
`npm version <level> --no-git-tag-version` so the lockfile stays in sync.

**Branching.** `feature/<name>` or `fix/<name>`, one per unit of work, deleted after merge.

**Never commit until it builds.** Run tests *and* the type checker — a green test run is not
evidence the build compiles, because most runners strip types without checking them. That exact
gap once let 57 type errors sit on `main` under a fully green suite.

**Your specs stay private.** The shipped `.gitignore` excludes `context/*` except
`project-overview.md`, `current-feature.md` and `current-fix.md`. Delete that block if you want
specs in the repo. If you keep it, note that archiving a spec at `/feature complete` is then a
plain filesystem move, not a commit.

---

## Caveats — the opinionated parts

This came out of one real project. Some of it is general, some is that project's taste wearing a
uniform. Change these freely:

- **The testing scope** (`server actions + utilities only, no component tests`) suits a codebase
  with heavy pure logic and browser verification. If your risk lives in components, that rule is
  wrong for you.
- **`npm version`** assumes Node. Any language works with this workflow — swap the bump command in
  the two `complete.md` files and in `ai-interaction.md`.
- **The CI's `prisma generate` and `migration-presence` job** assume Prisma. Delete or repoint them.
- **The `coder` agent's "comments in {{language}}, one short line"** was a deliberate choice on a
  bilingual project. Yours may want the opposite.
- **`ai-interaction.md` says ask before committing.** If you would rather it commit freely, change
  that line — but the version bump must stay inside the final commit or the merge loses it.
- **Croatian/English i18n rules, subdomain routing, entitlement flags** — all stripped already.
  If you find a leftover reference to voting, elections or `electius`, it is a bug in this
  template; delete it.

### Two things fixed on the way out of the source project

Kept here so nobody re-introduces them:

1. `fix/actions/{load,start}.md` referenced `current-feature.md` — copy-paste from the feature
   skill, meaning `/fix load` wrote to the wrong file. Corrected.
2. `code-scanner.md` had accumulated ~180 auto-captured MCP tool names in its frontmatter (Canva,
   Gmail, TickTick, MongoDB…). Trimmed to what it actually uses. Worth re-checking yours
   periodically — that list grows silently.

### What this template does not give you

No application code, no auth, no database, no component library, no E2E setup. Deliberately: a
starter with those rots the moment its dependencies move, and you end up fighting someone else's
half-removed decisions. This is the part that stays true.

---

## License

Yours. Do what you like with it.
