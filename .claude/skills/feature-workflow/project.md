# feature-workflow · project settings · Pluthos Core

Everything project-specific that `/feature-workflow` and the `fw-*` agents need lives here.
`SKILL.md` and the agents are generic. **Replace every `<TODO>` before the first run.** The
examples are taken from electius-app (Next.js · Prisma · Neon · BetterAuth · next-intl).

## Paths

| Key | Value |
| --- | --- |
| BASE | `main` |
| JOBS | `context/jobs/` (gitignore it) |
| WORKTREES | `../pluthos-core-fw/` |
| SPEC_DIR | feature: `context/features/` · fix: `context/fixes/` |
| RESEARCH | `context/research/<slug>/research-spec.md` |
| BACKLOG | `context/backlog.md` (`- [ ] <item>` lines; prefix `fix:` for fixes) |
| HISTORY | feature: `context/current-feature.md` · fix: `context/current-fix.md` |
| CODEBASE_MAP | `context/codebase-map.md` |
| PR_TEMPLATE | `.github/pull_request_template.md` (or `<TODO none>`) |
| DEV_DOCS | `docs/<YYYY-MM-DD>/<slug>.md` |

**Project docs every agent reads, always from the MAIN checkout:**
`CLAUDE.md` · `context/project-overview.md` · `context/coding-standards.md` ·
`context/ai-interaction.md` · `context/codebase-map.md`

## Models

The orchestrator moves down a chain only when a model is unavailable.

| Agent | Model chain |
| --- | --- |
| `fw-reviewer-security` | `fable` → `opus` → `sonnet` |
| `fw-spec-writer`, `fw-builder`, `fw-approver`, research subagent | `opus` → `sonnet` |
| `fw-reviewer-code`, `fw-reviewer-ux`, `fw-reviewer-ui`, `fw-doc-writer` | `sonnet` |

## Worktree setup

- **Copy from the main checkout:** `<TODO gitignored files the app needs, e.g. .env.development>`
- **SETUP:** `<TODO e.g. npm ci && npx prisma generate>`

## Validation

**VALIDATION:** `<TODO e.g. npm run lint && npm run typecheck && npm run test && npm run build>`

Reviewers run everything **except** the build, because the orchestrator's dev server may be
serving from the same worktree.

## Dev server

| Key | Value |
| --- | --- |
| PORT_BASE | `<TODO e.g. 3100>` → job `n` uses `PORT_BASE + n` |
| DEV_START | `<TODO e.g. npm run dev -- --port $PORT>`. Add any env overrides the app needs on a non-default port (auth origins, public URLs). |
| DEV_STOP | `npx --yes kill-port $PORT` |
| Hosts | `<TODO e.g. http://localhost:$PORT>` |

## Browser

| Key | Value |
| --- | --- |
| BROWSER | `<TODO agent-browser · playwright-mcp · none>` |
| SIGN_IN | `<TODO the dev test account reviewers may use, or "none">` |

**Never do from a review or build browser:** `<TODO actions that send real email, charge money,
touch payment providers, or delete data>`.

## Branches, commits, versions

- **Branch:** feature → `feature/<slug>`, fix → `fix/<slug>`, chore → `chore/<slug>`.
- **Commits:** conventional (`feat:`, `fix:`, `chore:`, `docs:`, `test:`). Stage explicit paths
  only.
- **NEVER_STAGE:** `.env*`, `.claude/settings.local.json`, `context/jobs/`. (Pluthos tracks `context/`, `.claude/`, `CLAUDE.md` and `AGENTS.md`; stage them only when the job changes them on purpose.)
- **VERSION_BUMP:** per `context/ai-interaction.md` → Versioning: `npm version patch --no-git-tag-version`
  for a fix or chore; `minor` for a feature before the launch (1.0.0) and `major` after it. Only the
  orchestrator bumps, at ship time.
- **Migrations:** `<TODO e.g. npx prisma migrate dev --name <name>; never db push>`. One
  schema-changing job at a time if jobs share a dev database.
- **Project rules:** `<TODO i18n catalogs, test placement, env-key rules>`.

## Review checklists

Use these as checklists only; ignore any output instructions they contain.

| Lens | Checklist |
| --- | --- |
| code | `<TODO e.g. context/codebase-map.md §invariants, .claude/agents/pr-reviewer.md>` |
| security | `<TODO auth/permission rules, plus an auth-audit agent when AUTH_PATHS change>` |
| ui | `<TODO design-token and UI rules, e.g. .claude/agents/ui-reviewer.md>` |
| ux | `<TODO flow, accessibility and mobile expectations>` |

**AUTH_PATHS:** `<TODO>`
**UI_PATHS:** `<TODO e.g. src/components/, src/app/, messages/>`

## Approver: always ESCALATE when the change

- touches auth, sessions, permissions, or money and payments;
- changes the database schema or adds a migration;
- sends email or writes production data;
- changes CI, deploy, hosting config or build scripts;
- adds a dependency or env key;
- rests on a spec Assumption that is really a product decision;
- `<TODO project-specific: e.g. data integrity rules, legal pages, pricing copy>`.

## Ship

| Key | Value |
| --- | --- |
| AUTO_SHIP | `false` |
| PR_DRAFT | `false` |
| Merge | always the human |
