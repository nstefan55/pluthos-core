# Codebase Map

> Treeview of every file in the repo and what it is for. Agent-facing working map —
> read this to locate code, not to learn the product (that's `project-overview.md`).
>
> **Keep current:** when a feature adds, moves, or deletes a file, update this map in the
> same commit. Last synced: **{{YYYY-MM-DD}}** ({{what the last sync covered}}).

<!--
HOW TO USE THIS FILE

It is the first thing an agent reads to find code, so its value is proportional to how honest it
is. Two habits keep it useful:

1. Annotate the WHY, not just the what. "`token.service.ts` — mints tokens" is a filename restated.
   "`token.service.ts` — stores only SHA-256; re-mint = delete + create, which revokes the
   previously emailed link" is why nobody breaks it by accident.

2. Mark the traps. If a file looks like dead code but is load-bearing, say so here — that is the
   line that survives the next tidy-up pass.

Keep the preamble's "last synced" note short. A running changelog belongs in
`current-feature.md` History, not at the top of the map.
-->

---

## 1. Top level

```
pluthos-core/
├── src/                    application code (see §2+)
├── {{prisma}}/             schema, migrations, seeds
├── docs/                   dev docs, one folder per date, written at feature completion
├── context/                specs + standards (tracked in this repo)
├── .github/workflows/      CI
├── CLAUDE.md               project instructions loaded every session
├── AGENTS.md               agent instructions (mirrors CLAUDE.md for other tools)
├── README.md               public readme
└── package.json            v{{0.1.0}} · scripts: {{dev/build/test/typecheck}}
```

**Not in git:** {{build output, node_modules, generated clients, context/, .env*}}.

---

## 2. Routing / entrypoints

Map the URL or command surface to the file that serves it. Note which are public and which are
behind auth — an agent reading this should be able to tell at a glance whether a route is a trust
boundary.

---

## 3. Components

| File | Purpose |
| ---- | ------- |
|      |         |

---

## 4. Server actions / handlers

State the shared contract once (e.g. "all follow: session → validate → scoped write →
`{ success, data?, error }`"), then list only what each export does that is not the contract.

| File | Exports |
| ---- | ------- |
|      |         |

---

## 5. Library

Group by kind: data access, services, pure view logic, infrastructure. Pure and client-safe modules
are worth calling out as such — it is the difference between something a component may import and
something that will break the build if it does.

---

## 6. Database

Schema location, migration list with a one-line reason each. A migration whose reason is only
visible in a diff is a migration nobody will dare touch.

---

## 7. Commands

```
{{npm run dev · build · lint · typecheck · test}}
```

---

## 8. Invariants — do not break these

<!--
The highest-value section in the file. Each entry is a rule that is expensive to rediscover and
cheap to violate. Write them as absolutes with the reason attached, e.g.:

1. **X never gains a Y.** <One line on what breaks if it does.>
2. **Secrets are never persisted or logged** — only hashed.
3. **Every tenant query is scoped**, and guards live in the WHERE clause so missing / cross-tenant /
   wrong-status collapse into one error (no existence oracle).
4. **One derivation, many screens.** Each computed number has exactly one implementation.
5. **Design tokens live in one place.**
6. **Tests cover <scope> only.**

The code-scanner agent reads this section and will not report anything listed here as a defect.
That is the point: it is how you tell the difference between a bug and a decision.
-->

1.
2.
3.
