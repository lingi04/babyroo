# Reviewed event follow-up after PR #4 SQL application

## Superseding operator scope

The operator requested reverting application/server runtime implementation because it belongs in another task, and explicitly selected keeping Prisma schema/migration and correction SQL. Restore all app files and server runtime/import/admin/recommendation files to `42b0cdd`, retain server/data and server/prisma, and retain crawler data-preservation safeguards. Historical feature implementation and test notes below describe work that was subsequently reverted. Notes/policy storage remains, but UI display and recommendation consumption are no longer implemented in this PR. Do not roll back the live DB.

## Authorization and boundaries

The operator already applied PR #4 SQL and authorized a NEW incremental SQL file wrapped in its own BEGIN/COMMIT, committing and pushing it. Never edit/reapply the original refresh SQL, connect to a database, execute SQL, merge a PR, rerun the crawler, or automatically publish newly created rows.

Approved data scope: DIMA existing-row enrichment; verify Seoul Water Recycling Experience Center existing records before targeted corrections; Baby Shark location and admission enrichment; Seoul Children's Museum general-admission enrichment; Secrets of Wood booking correction; Christmas Carol venue/price/summary reconciliation. Skip Family Life workshop. Gongyemaeul requires explanation, not implementation approval; leave unchanged. Remaining previously reviewed candidates are out of scope.

Approved feature direction: readable visit cautions plus structured visit conditions stored in DB, shown in app detail, consumed in recommendations. UI comparison is prepared outside the repo at visit-notes-preview.png; current panel is a source reconstruction, not a device screenshot. User subsequently replied `ㅇㅇ`, approving preview placement and policy: verified contradictions excluded, unresolved context cautioned; existing unknown-age restriction retained. Product Design audit plugin unavailable; preview uses claude-design source/token review and browser rendering; do not claim plugin audit or native-device verification.

## Data implementation

- Work from PR #4 commit 42b0cdd03020367fdb6c27ccd656be0eb8b8658b on separate fix/reviewed-event-follow-up branch, keeping bootstrap main clean.
- Collect exact IDs, official sources and quotes; distinguish unverified facts from contradicted ones. Preserve existing verified details and publication statuses.
- Same-event identity reconciliation is explicit and human-reviewed, not a global fuzzy-merge relaxation.
- Keep catalog snapshot in sync with approved patches; add an evidence manifest identifying baseline, changed fields, and official sources.
- Generate a new follow-up SQL transaction only. Existing rows: targeted ID updates for reviewed fields, no publication_status assignments, no archive updates. New rows: explicit draft INSERT with collision protection; do not use arbitrary ON CONFLICT UPDATE. Never replay PR #4 inserts, ordinary updates or expired archives.
- Make application requirements and baseline assumptions explicit. Do not pretend current database values were inspected. Protect against overwriting unrelated admin edits via per-field expected-old checks/preconditions as appropriate.
- Use TDD for incremental SQL generation/validation, verify empty changes/no accidental fields/status preservation/quoting/idempotency guards. SQL execution against live or test DB is outside authorization; validate generated structure with offline tools/tests.
- Add readable per-record review notes for facts not storable until visit policy feature is approved. Do not overload summary with unrelated machine semantics.

## Approved feature implementation

Event fields: visitNotes (readable string array) and visitPolicy (validated versioned JSON). API/repositories/detail DTO/app mappings carry both, null/absent remains backward compatible. Policy explicitly distinguishes hard eligibility from target audience and unknown condition checks; never parse natural language into exclusion rules. Known hard contradictions exclude; missing session availability or guardian context creates a caution, not fabricated eligibility. Preserve existing unknown-age restriction unless explicit verified hard admission policy supplies evidence. Include source/effective-date scoping for birth-year/calendar-age rules. Admin edit/import/crawler paths must preserve or explicitly support the fields; never drop them inadvertently. Schema migration, API validation, recommendation tests, UI accessibility/render checks required. V1 JSON contract supports explicit birthYearMax, advisory targetAgeYears, booking mode, guardian requirement, closedDates and confirmationRequired prompts. General calendar-year/sibling/group rules remain visible notes, not inferred hard filters.

## Review decisions and verification evidence

- Plan reviewer required null-safe per-field old/new guards, exact identity/collision checks, replay without timestamp churn and a separate generator rather than weakening ordinary refresh DML. Implemented a dedicated generator with preflight DO assertions and table write serialization.
- Official water verification corrected the earlier report: the actual existing row is GENERAL admission, not the cached group-tour row. Keep free/guardian facts, remove unsupported age claims; never apply group-tour age/headcount/seasonal restrictions.
- Data source research completed: three existing source corrections and two missing dated events; parent added verified national-childrens-museum notes and water general-admission correction. Final data delta: five updates, two explicit drafts, 206 to 208 catalog rows.
- Schema/API/app tests reached server75pass/1skip, mobile detail16pass, app TypeScript pass. App full-suite10fail match baseline10fail; Python189pass.
- SQL independent execution verified all10standard cases plus31edited-field rejection probes and untouched-field preservation. SQL reviewer requested strict40hex metadata validation and generator prerequisite-comment reproducibility; assigned a separate fix agent.
- Feature reviewer requested strict booking type validation, explicit import/admin field round trips, safe mock handling and standalone publish preservation/guard; assigned a separate fix agent.
- Main also added a regression and fix so a verified birth-year rule does not erase an independent maximum-month bound.

## Acceptance checks

- Every approved event is handled or has an explicit evidence blocker, with sources.
- Existing identities are preserved; new rows draft; existing statuses unchanged.
- Original PR #4 SQL remains byte-identical.
- Follow-up SQL has exactly one transaction and only intended incremental statements, with safe replay/identity checks.
- Catalog/data validation and relevant tests pass; independent review before commit/push.
- Remote branch SHA and files read back after push; no merge or DB side effects.
- Report exact SQL path, commit, branch/PR, verified checks and held feature scope.

## Model usage

| Stage | Agent | Plugin / skill used | Model used | Reasoning level | Evidence |
|---|---|---|---|---|---|
| Plan | Main | github, babyroo-discovery-dry-run, test-driven-development, claude-design, grill-with-docs | gpt-6.1-sol | Unknown | Runtime model metadata; repo/source/token inspection, user structured-policy selection, UI preview approved by user |
| Research | Water verification child | grounded-citations assigned | Unknown | Unknown | Completed official program-specific verification; report and source quotes saved |
| Research | Scoped event evidence child | grounded-citations assigned | Unknown | Unknown | Completed official program-specific verification; report and source quotes saved |
| Review the plan | Separate reviewer | requesting-code-review | gpt-6.1-sol | Unknown | Completed; null-safe guards, identity collisions, replay and separate-generator requirements incorporated. |
| Implement | Main | test-driven-development | gpt-6.1-sol | Unknown | Approved UI and policy; Implementation and review fixes completed |
| Verify | Separate reviewer | requesting-code-review | gpt-6.1-sol | Unknown | SQL execution/data scope passed; metadata SHA validation and regeneration fixes executed and verified. Feature re-review passed with no blockers. |
| Implement | Feature-fix child | test-driven-development, requesting-code-review | gpt-6.1-sol | Unknown | Shared strict validator, import/admin roundtrips, safe mock exclusion, standalone-publish guards; RED/GREEN recorded by child. |
| Verify | Main | requesting-code-review | gpt-6.1-sol | Unknown | Server85pass/1skip, app TypeScript pass, app184pass/10baseline failures, Python195pass; PGlite12groups/31field conflicts. |

## Delivery status

- Data/SQL commit `200b36b` and migration commit `45dfd20` pushed to the existing PR #4 branch; exact remote SQL bytes and branch SHA read back.
- API/app/recommendation/import/admin/crawler-guard changes are implemented and tested; final independent re-review passed (20 focused server tests, 23 focused app tests, 5 pipeline tests).
- Original SQL remains unchanged. Production DB untouched; only ephemeral WASM PostgreSQL used for SQL verification.

