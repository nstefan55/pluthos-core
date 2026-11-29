# Test Action

1. Read current-feature.md to understand what was implemented
2. Identify the units this project tests (see @context/coding-standards.md → Unit Testing for
   the scope — by default: server actions and utilities, not components) that this feature
   added or modified
3. Check if tests already exist for these functions
4. For functions without tests that have testable logic, write unit tests:
   - Use the project's configured test runner
   - Test happy path and error cases
   - Do not write tests just to write them. Use your best judgement
5. Run the test command to verify all tests pass
6. Report test coverage for the new feature code
