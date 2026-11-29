---
name: cleanup
description: Clean up project housekeeping tasks (add "run" to execute fixes)
argument-hint: run|check
---

Review the codebase for cleanup tasks:

1. Make sure that the history in @context/current-feature.md is in order from oldest to newest
2. Find unnecessary debug logging (`console.log` and friends) in the source tree
3. Look for logging that could expose secrets or personal data in production; use `/security-review` if a deeper pass is warranted
4. Find unused imports
5. Check for stale TODO comments
6. Find orphaned/unused files
7. Check that `context/` files match the actual project state — especially @context/codebase-map.md
8. Check that `.env.production` declares the same variable NAMES as `.env.development` (values will differ). Report anything missing, and anything declared twice in one file — a duplicate key silently wins
9. Find `@ts-ignore` / `# type: ignore` / equivalent suppressions that might be stale
10. Run the type checker. A green test suite is NOT evidence that the build compiles — most runners strip types without checking them

**Mode: $ARGUMENTS**

If no argument or argument is "check":

- Only report findings, don't modify anything
- List what WOULD be cleaned up

If the argument is "run" or "fix":

- First, report all findings with numbered items
- Then ask: "Which items would you like me to fix? (enter numbers like 1,3,5 or 'all' or 'none')"
- Wait for user response before making any changes
- Only fix the items the user specifies
- Report what you changed
- If the changes get committed (chore branch), bump the app version with a `patch` bump first — `npm version patch --no-git-tag-version` — per @context/ai-interaction.md → Versioning (chores are never minor/major)
