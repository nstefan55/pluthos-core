# Complete Action

1. Bump the app version (semver in package.json) BEFORE the final commit, on the feature branch, so the merge carries it:
   - Follow @context/ai-interaction.md → Versioning. In short: the launch is 1.0.0. **Before the launch**, a feature is a `minor` bump (e.g. 0.7.0 → 0.8.0). **From the launch on**, a feature is a `major` bump (e.g. 1.2.0 → 2.0.0).
   - Run `npm version minor --no-git-tag-version` (or `major` after the launch) so package.json AND package-lock.json stay in sync
   - Never bump to 1.0.0 before the launch; the launch bump is the user's call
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
