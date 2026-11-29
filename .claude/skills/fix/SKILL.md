---
name: fix
description: Manage current fix workflow - start, review, explain or complete
argument-hint: load|start|review|explain|test|complete|document
---

# Fix Workflow

Manages the full lifecycle of a fix from spec to merge.

## Working File

@context/current-fix.md

### File Structure

current-fix.md has these sections:

- `# Current Fix` - H1 heading with fix name when active
- `## Status` - Not Started | In Progress | Complete
- `## Goals` - Bullet points of what success looks like
- `## Notes` - Additional context, constraints, or details from spec
- `## History` - Completed fixes (append only)

## Task

Execute the requested action: $ARGUMENTS

| Action     | Description                                                                                   |
| ---------- | --------------------------------------------------------------------------------------------- |
| `load`     | Load a fix spec or inline description                                                         |
| `start`    | Begin implementation, create branch                                                           |
| `review`   | Check goals met, code quality                                                                 |
| `explain`  | List out what changed and why from a senior teacher standpoint                                |
| `test`     | Check for testable logic in the units this project tests                                      |
| `document` | Write documentation for developers in @docs, a file named after the current fix in kebab-case |
| `complete` | Commit, push, merge, reset                                                                    |

See [actions/](actions/) for detailed instructions.

If no action provided, explain the available options.
