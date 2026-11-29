# {{Feature Name}} — Implementation Spec

> One paragraph: what this builds and why now. If the spec exists because another document asked a
> question, name it. Written {{YYYY-MM-DD}}.
>
> **Branch:** `feature/{{name}}`
> **Version:** {{current}} today → {{minor bump}} on landing.
> **Authority:** `ai-interaction.md` for the workflow · {{other specs this must not contradict}}.
> Restate nothing from them here — a rule copied into two files is a rule that will disagree with
> itself.

<!--
HOW TO USE THIS TEMPLATE

Delete every section you do not need. A spec is not improved by empty headings.

The sections that consistently earn their place are §0 (what is true today, verified), §2
(decisions), and the last one (what this deliberately does NOT do). Those three are what stop the
implementation drifting. The rest is scaffolding.

Save as `context/features/{name}-spec.md`, load with `/feature load {name}-spec`, and it moves to
`commited/` at `/feature complete`.
-->

---

## 0. Status — what is true today

Verified by inspection on {{date}} against `main` @ `{{sha}}`.

| Probe | Command | Result |
| ----- | ------- | ------ |
|       |         |        |

State the current behaviour as *evidence*, not memory. A spec written against what you assume the
codebase does will produce an implementation that does not fit it. If a claim here cannot be backed
by a command someone else can run, either run it or drop the claim.

---

## 1. The problem

What is wrong or missing, and who feels it. If this is a gap rather than a bug, say what happens
today in its absence.

---

## 2. Decisions

Anything the implementer must not decide alone. Each gets an ID so History entries and code
comments can cite it.

| # | Decision | Options | Recommendation |
| - | -------- | ------- | -------------- |
| D1 |         |         |                |

Mark clearly which decisions are **taken by recommendation** (proceed unless told otherwise) and
which are **blocking** (stop and ask at `/feature start`). A spec that makes everything blocking
does not get built; one that makes nothing blocking gets built wrong.

---

## 3. Design

The shape of the solution. Name the files that will be created, changed and deleted.

| File | Change |
| ---- | ------ |
|      |        |

Call out the **load-bearing** choice — the one where a plausible alternative would produce a subtly
wrong result — and say why the alternative is wrong. That paragraph is the reason this document
exists.

---

## 4. Data / schema

Migrations, columns, indexes. For each column: why a column rather than a JSON key, or vice versa.
If there is a reason a plausible alternative shape fails, write it here; it is invisible in a diff.

---

## 5. Interfaces

Signatures, payloads, and error shapes. Where a value crosses a trust boundary, say so.

---

## 6. Verification

How anyone knows this works. Split honestly:

- **Automated:** what the tests will pin, and which mutation each test is meant to catch.
- **Live:** what must be exercised by actually running it, and against what data.
- **Not verifiable here:** paths that cannot be reached in this environment. Naming them now is
  what stops them being quietly claimed as done later.

---

## 7. Out of scope

What this deliberately does NOT do, and where each item goes instead (usually
`future-updates-spec.md`). The most common way a spec fails is by being silently larger than it
said it was — this section is the defence.
