# Pluthos Core — Project Overview

> One paragraph: what this product is, who it is for, and what it guarantees. Write it so a new
> collaborator understands the product before they see a line of code. This file is about the
> **product**; `codebase-map.md` is about the **files**. Keep them apart — the moment this file
> starts listing directories, both become stale.

|                |                                        |
| -------------- | -------------------------------------- |
| **Status**     | Pre-MVP, no app code yet               |
| **Repo**       | https://github.com/nstefan55/pluthos-core |
| **Deployed**   | not yet                                |

---

## The Problem

What is broken about how people do this today, and why the existing options do not solve it.
Be specific — name a competitor and a price if you can. This section is what stops scope creep:
a feature that does not serve this problem is a feature you are not building.

## Target Users

| Segment | Use case |
| ------- | -------- |
|         |          |

## Core Flows

The two or three journeys that matter. A `mermaid` diagram earns its place here if the flow has
branches; a numbered list is fine if it does not.

```mermaid
flowchart LR
    A["1 · Step"] --> B["2 · Step"] --> C["3 · Step"]
```

## Features

Group by surface (admin, public, API…). For each: what it does, and any tier/entitlement gate.
Do NOT list features that are not built — those belong in `future-updates-spec.md`. A roadmap
item sitting in this file will be read as shipped.

## Data Model

The entities and their relationships. If the schema has a guarantee that is enforced structurally
rather than by application logic — a relation deliberately absent, a column that stores only a
hash — say so **here** as well as in the schema, and say why.

| Property | How it's enforced |
| -------- | ----------------- |
|          |                   |

## Architecture

Layers and what talks to what. External services and what each is for.

```mermaid
graph TB
    Client --> App
    App --> DB[("Database")]
```

## Security Model

| Measure | Implementation |
| ------- | -------------- |
|         |                |

## Tech Stack

| Layer | Choice |
| ----- | ------ |
| Framework |    |
| Language  |    |
| Database  |    |
| Auth      |    |
| Hosting   |    |

## Monetization

Tiers, what each includes, and the value metric. If entitlement enforcement is gated behind a flag
during development, say which flag and what its default means.

## Known Limitations

| Limitation | Cause | Plan |
| ---------- | ----- | ---- |
|            |       |      |

---

## Related Documents

- `coding-standards.md` — how code is written here
- `codebase-map.md` — where everything lives
- `design-system-spec.md` — tokens and components
- `ai-interaction.md` — the workflow
- `future-updates-spec.md` — everything planned but unbuilt
