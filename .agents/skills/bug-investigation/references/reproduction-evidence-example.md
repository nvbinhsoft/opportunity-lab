# Example — A reproducible filtering bug

> Illustrative example, **not** evidence that a particular project currently has this defect. Read only when a concrete example would clarify reproduction or root-cause reporting.

**Report:** `GET /tasks?status=completed&priority=high` returns a completed item with low priority.

**Observed versus expected**

- Reported: combined filters return at least one item that matches only `status`.
- Expected: each result matches **both** supplied filters.
- Not yet proven: whether the behavior occurs in every supported database and version.

**Hypothesis:** A service returns the first filtered query result early and never applies the second condition.

**Possible evidence sequence** (only when testing and edits are authorized):

1. Inspect service and query code to see whether there is an early return.
2. Build a deterministic regression case with one completed/high, one completed/low, and one open/high task.
3. Run the test against the original behavior and record whether it fails **on the intended assertion**. If the test cannot start due to environment restrictions, record **Blocked**, not a successful red test.
4. Apply the smallest authorized fix. Rerun the same test, then relevant regression checks.
5. If production uses PostgreSQL and tests use H2, state that parity remains unverified until appropriate PostgreSQL checks run.

**Example report language:**

- **Cause:** Confirmed by inspecting the early-return code path; supported by a failing regression test *only if it was actually run*.
- **Correction:** Both filters now contribute to the query; a separate approval may be needed for any error-contract change.
- **Verification:** Report exact commands, outcomes, and environment; never invent red/green results.
- **Limits:** Describe untested databases, permissions, or behavior.
