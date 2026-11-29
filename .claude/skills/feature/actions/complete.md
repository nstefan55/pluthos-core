# Complete Action

1. Bump the app version (semver in package.json) BEFORE the final commit, on the feature branch, so the merge carries it:
   - Judge the feature's weight first:
     - **Regular feature** → `minor` bump (e.g. 0.4.0 → 0.5.0). This is the default.
     - **Major feature** (milestone / architectural / headline release) → `major` bump (e.g. 0.4.0 → 1.0.0). Reserved — when unsure, ask the user; a major bump is their call.
   - Run `npm version minor --no-git-tag-version` (or `major`) so package.json AND package-lock.json stay in sync
   - Only features may ever be major — fixes/chores are always patch (see the fix skill)
2. Stage all changes and commit with a descriptive message
3. Switch to main and merge the feature branch (no push yet)
4. Delete the local feature branch
5. Archive the feature spec: move `context/features/{name}.md` → `context/features/commited/{name}.md`
   - Only if the feature was loaded from a spec file — an inline-description feature has nothing to move
   - Use `git mv` if the file is tracked, plain `mv` otherwise (if `context/` is gitignored, this is a filesystem move and never enters a commit)
   - A spec whose H1 or branch declares it a **fix** goes to `context/fixes/commited/` instead — the spec's own declaration wins over which folder it was sitting in
6. Reset current-feature.md:
   - Change H1 back to `# Current Feature`
   - Clear Goals and Notes sections (keep placeholder comments)
   - Add feature summary (including the new version number) to the END of History
7. Commit the reset: `chore: reset current-feature.md after completing [feature]`
8. Push main to origin ONCE (single push with all changes)
9. If feature branch was previously pushed, delete it from origin
