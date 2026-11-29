# Load Action

1. Check $ARGUMENTS (after "load"):
   - If it looks like a filename (single word, no spaces): Look for `context/fixes/{name}.md` OR `context/features/{name}.md`
   - If it's multiple words: Use as inline fix description, generate goals
   - If empty: Error - "load" requires a spec filename or fix description

2. Update current-fix.md:
   - Update H1 heading to include fix name (e.g., `# Current Fix: Expired Token Sends`)
   - Write goals as bullet points under ## Goals
   - Write any additional notes/context under ## Notes
   - Set Status to "Not Started"

3. Confirm spec loaded and show the fix summary
