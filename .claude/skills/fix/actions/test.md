# Test Action

1. Read current-fix.md to understand what was fixed
2. Identify the units this project tests (see @context/coding-standards.md → Unit Testing for
   the scope) that this fix touched
3. Write a test that would have FAILED before this fix and passes after it — that is the one
   test a fix always earns. Verify this by reverting the fix mentally (or actually) and
   confirming the new test goes red
4. Check whether existing tests around the changed code still assert the right thing
5. Run the test command to verify all tests pass
6. Report which test pins the fix
