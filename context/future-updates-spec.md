# Future Updates

> The single sink for everything planned but unbuilt. One file, not fifteen.
>
> **Why one file:** ideas scattered across a dozen "phase-2" documents are ideas nobody reads.
> When a feature branch surfaces something worth doing later, it lands here in the same session —
> that is the only moment the reasoning is still cheap to write down.
>
> **What belongs here:** deferred features, known ceilings, upgrade paths for deliberate
> simplifications, and launch blockers. **What does not:** anything already built (that is
> `project-overview.md`) and anything currently in flight (that is `current-feature.md`).

---

## Launch Blockers

Things that must be true before this ships to real users. Number them so they can be referenced
from a spec or a History entry.

| # | Blocker | Why it blocks | Status |
| - | ------- | ------------- | ------ |
| L1 |        |               | open   |

---

## {{Category — e.g. Billing}}

### {{Item name}}

**What:** one or two sentences.
**Why deferred:** the actual reason — a missing decision, a dependency, a cost, or simply not worth
it yet. "No time" is not a reason; it will not help the person who picks this up.
**Upgrade path:** the concrete first step, and what it depends on.
**Cost of not doing it:** what breaks, or stays awkward, in the meantime.

---

## {{Category — e.g. Performance}}

---

## {{Category — e.g. DevOps & Tooling}}

---

## Known Ceilings

Deliberate simplifications currently in the code, with the point at which each stops being
acceptable. Each should correspond to a marker in the source so the two cannot drift apart.

| Where | Simplification | Breaks when | Upgrade |
| ----- | -------------- | ----------- | ------- |
|       |                |             |         |

---

## Operational — needs a human

Things no amount of code can verify: a setting in a third-party dashboard, an environment variable
in the hosting provider, a DNS record. These are the items that fail **silently** — the app cannot
detect that they were never done, so if they are not written here they are lost.

| # | Action | Where | Consequence if missed |
| - | ------ | ----- | --------------------- |
| O1 |       |       |                       |
