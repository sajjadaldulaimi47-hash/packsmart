---
name: quality-check
description: Review PackSmart project quality, correctness, security and specification compliance.
---

# PackSmart Quality Check

Review the current PackSmart implementation without changing files.

1. Read `AGENTS.md` and `docs/specification.md` before reviewing.
2. Run `npm test`; report the actual result.
3. Review business logic, including empty inputs, boundaries and rounding.
4. Review input validation, error handling and localStorage persistence/recovery.
5. Check security and safe DOM manipulation, especially user-provided text.
6. Review accessibility, keyboard support, reduced motion and responsive design.
7. Check readability, maintainability and duplicated or unnecessary code.
8. Check documentation and implementation against the specification.
9. Report each review point independently as **PASS**, **FAIL** or **NOT VERIFIED**.
10. Support findings with file names, line numbers and specific evidence. Distinguish automated test results from manual checks.

Never claim untested behavior has passed. Mark checks **NOT VERIFIED** when evidence or tools are unavailable. Do not modify files, commit or push during a review without explicit user approval.
