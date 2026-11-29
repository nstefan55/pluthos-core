---
name: feature
description: Manage current feature workflow - start, review, explain or complete
argument-hint: load|start|review|explain|test|complete|document
---

# Feature Workflow

Manages the full lifecycle of a feature from spec to merge.

## Working File

@context/current-feature.md

### File Structure

current-feature.md has these sections:

- `# Current Feature` - H1 heading with feature name when active
- `## Status` - Not Started | In Progress | Complete
- `## Goals` - Bullet points of what success looks like
- `## Notes` - Additional context, constraints, or details from spec
- `## History` - Completed features (append only)

## Task

Execute the requested action: $ARGUMENTS

| Action     | Description                                                                                                       |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| `load`     | Load a feature spec or inline description                                                                         |
| `start`    | Begin implementation, create branch                                                                               |
| `review`   | Check goals met, code quality                                                                                     |
| `explain`  | List out what changed and why from a senior teacher standpoint                                                    |
| `test`     | Check for testable logic in the units this project tests                                                          |
| `document` | Write documentation for developers in @docs, a file named after the current feature in kebab-case                 |
| `complete` | Commit, push, merge, reset                                                                                        |

See [actions/](actions/) for detailed instructions.

If no action provided, explain the available options.
