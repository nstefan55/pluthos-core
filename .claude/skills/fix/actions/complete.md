# Complete Action

1. Bump the app version BEFORE the final commit, on the fix branch, so the merge carries it:
   - A fix or chore is a minor update: `patch` (e.g. 0.7.0 → 0.7.1). Only a major update (a big change that adds no feature, such as an SDK upgrade) takes `minor`; ask if unsure. Never `major` (see @context/ai-interaction.md → Versioning)
   - Run `npm version patch --no-git-tag-version` so package.json AND package-lock.json stay in sync
   - ⚠️ Check the version on `main`, not just on the branch. If another branch merged while this one
     was open, a three-dot diff (`git diff main...HEAD -- package.json`) is taken from the merge base
     and hides it — two branches can then bump to the same number and git reports no conflict.
2. Stage all changes and commit with a descriptive message
3. Switch to main and merge the fix branch (no push yet)
4. Delete the local fix branch
5. Archive the fix spec: move `context/fixes/{name}.md` → `context/fixes/commited/{name}.md`
   - Only if the fix was loaded from a spec file — an inline-description fix has nothing to move
   - Use `git mv` if the file is tracked, plain `mv` otherwise (if `context/` is gitignored, this is a filesystem move and never enters a commit)
   - If the spec was sitting in `context/features/`, it still lands in `context/fixes/commited/` — a fix spec is archived by what it is, not by where it was filed
6. Reset current-fix.md:
   - Change H1 back to `# Current Fix`
   - Clear Goals and Notes sections (keep placeholder comments)
   - Add fix summary (including the new version number) to the END of History
7. Commit the reset: `chore: reset current-fix.md after completing [fix]`
8. Push main to origin ONCE (single push with all changes)
9. If fix branch was previously pushed, delete it from origin
