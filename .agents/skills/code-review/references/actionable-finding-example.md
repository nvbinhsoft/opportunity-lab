# Example — An actionable review finding

> Hypothetical example to illustrate evidence structure. **Not** a claim about any particular repository. Open only when a structured review example helps.

**Finding:** Pagination can repeat or omit rows when sort values tie.

- **Location:** Point to actual `ORDER BY` or pagination lines in the reviewed diff (do not invent line numbers).
- **Severity:** Medium, **if** the use case requires stable paging and records commonly share the same sort value.
- **Confidence:** Plausible but unverified until the ordering and pagination behavior are checked.
- **Trigger:** Two records have the same `created_at` value and a cursor or page boundary falls between them.
- **Expected:** Paging returns each eligible record consistently under the documented pagination model.
- **Risk:** Ordering only by `created_at` leaves ties undefined; depending on paging strategy and concurrent inserts, items may repeat or be missed.
- **Provenance:** Determine whether the reviewed change introduced the sort or merely exposed a pre-existing limitation.
- **Suggested test/fix:** Verify a tie-heavy pagination case, and consider ordering by `(created_at, id)` with a matching cursor/contract if appropriate.

**Reviewer note:** Report as an actionable issue only if it is relevant to the actual code and contract. A review verdict is not permission to merge or deploy.
