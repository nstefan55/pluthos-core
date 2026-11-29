# Explain Action

1. Read current-fix.md to understand what was fixed
2. Run `git diff main --name-only` to get list of files changed
3. State the root cause in one or two sentences before listing files — a fix is only explained
   once the reader knows *why* it broke, not just what moved
4. For each file created or modified:
   - Show the file path
   - Give a 1-2 sentence explanation of what it does / what changed
   - Highlight any key functions, components, or patterns used
5. End with a brief summary of how the pieces fit together

## Output Format

## Root Cause

One or two sentences: what was actually wrong.

## Files Changed

**path/to/file.ts** (new)
Brief explanation of what this file does and why it was added.

**path/to/other.ts** (modified)
What changed and why.

## How It All Connects

Brief summary of the data/control flow between these files.
