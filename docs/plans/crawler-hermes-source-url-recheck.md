# Daily Hermes source URL recheck

## Agreed behavior

Run a separate Hermes job daily at 10:00 Asia/Seoul. Read `server/data/events.json` from remote main and select every existing event whose `needs_recheck` flag is missing or is the JSON boolean `true`. Skip false flags. Use each selected event's saved `source_url` directly. Generic searches, discovery leads and native collector refreshes are outside the job's scope.

Compare source-backed facts with the selected event. Apply supported corrections even when some required information remains unresolved. Clear the flag when the required details have been verified, including when clearing it is the sole change. Retain the flag on incomplete checks. An unavailable page, ambiguous event identity or unsupported claim supplies no correction. Open one review PR per changed run. A run with zero eligible records or zero changes ends with a summary.

## Open refresh PRs

Treat discovery refresh and source URL recheck as one PR queue. At startup, each job checks for an open PR to main from either refresh branch prefix as its first operation, before checkout, queue preparation, collection or page visits. If one exists, skip the run and report its URL. Merged, closed and unrelated PRs do not block a run. Check again before publishing and use a shared publishing lock in the Hermes environment so simultaneous runs cannot both pass the final check there.

## Implementation and acceptance

1. The main agent adds the job prompt and an isolated recheck path. Bind the selection and evidence to the same main commit, event ID and saved URL. Include native and external catalog records. A shared URL can be read once, but each edition must be identifiable from the page before applying evidence. Record an outcome for every selected ID, including missing URLs and unsuccessful visits.
2. Hermes reads each page ad hoc and judges the meaning of the evidence in context. Python validates the catalog and verifies that cited quotes occur in the captured page. Patch only verified, mutable event fields. Preserve other fields, unselected rows, record order and identities. Reuse the existing completion criteria for age, price, booking, venue, visit schedule and activity description. Ignore capture times and cosmetic differences when deciding whether to open a PR. Keep diagnostic-only results in the run output.
3. Reuse isolated Git checkout, authentication, locking, open-PR checks, stale-main protection and SQL generation where applicable. Include a concise review summary with the changed fields and supporting sources, and the corresponding reviewable SQL. Only a human merges or applies the SQL. Make a local dry run available. Keep retries from creating duplicate open PRs.
4. Register the named job in the existing Hermes environment with the daily schedule and PR submission enabled once its implementation is available on main. Verify the saved schedule, timezone, enabled state and prompt. If the deployment is inaccessible, deliver the exact registration command and report live activation as pending.

## Plan review decisions

Use a field-level patch for known IDs. The discovery proposal adapter expects a complete record and applies discovery identity rules, which can discard a supported correction when unrelated facts are missing. Keep the required categories listed above, and let Hermes judge whether the page supports each category in context. Require a source quote for each correction and each category counted toward completion. Python checks quote provenance, field types, event identity binding and coverage of required categories. Phrase matching from the discovery crawler does not gate this job. Include the evidence in the PR for human review. If the selection exceeds the evidence bundle limit, process it in batches against the same baseline and aggregate the results into one PR.

Use a dedicated runner path, branch prefix, PR wording and file allowlist for the catalog and its review artifacts. The discovery runner invokes `refresh_places.py`, which would also run unrelated collectors. Test a valid price correction with missing or invalid unrelated evidence and a complete check supported by wording outside the discovery phrase rules. For the partial check, verify that only the supported fields change and the flag stays true.

## Verification

The main agent runs targeted checks during implementation. A separate verifier checks a mixed catalog (true, false and absent flags), empty selection, native records, shared URLs and ambiguous editions, verified partial changes, complete flag-only changes, failed reads and no-change runs. Exercise the normal runner with an isolated Git fixture and simulated GitHub submission. Check that both jobs query open PRs as their first operation and skip before checkout or collection when either kind of refresh PR is open, and proceed when only closed or unrelated PRs exist. Check stale baseline handling, retry behavior, SQL and the absence of discovery, unrelated edits and timestamp-only PRs. Run the relevant crawler suite. Inspect scheduling in the actual Hermes profile when accessible.

## Model usage

| Workflow stage | Agent | Plugin / skill used | Model used | Reasoning level | Evidence |
| --- | --- | --- | --- | --- | --- |
| Plan | /root | grill-with-docs | Unknown | Unknown | Checked the catalog, extraction and PR code. User confirmed completion, PR and scheduling behavior. |
| Review the plan | /root/recheck_plan_review | None | gpt-6.1-sol | medium | Agent dispatch settings. Independent reviewer checked the discovery adapter and PR runner. Incorporated both findings and the partial-price test above. |
| Implement | /root | None | gpt-6.2-sol | Unknown | Runtime model metadata. Added both startup checks, Hermes prompt, recheck application and shared PR submission. |
| Verify | /root/recheck_plan_review | None | gpt-6.1-sol | medium | Agent dispatch settings. Independently checked the startup PR gate and ran all 16 targeted tests successfully. Live GitHub was unavailable. |
| Verify | /root | None | gpt-6.2-sol | Unknown | Runtime model metadata. Targeted suite passed 16 tests. Isolated Git dry run produced catalog, evidence JSON and SQL. Full suite had 208 passes and one snapshot failure reproduced on untouched HEAD. Hermes deployment was unavailable. |
| Verify | /root/recheck_verification | None | Unknown | Unknown | Independently exercised actual Git with simulated GitHub submission and retry. Found invalid dates could discard valid corrections. Main agent fixed date rejection and added a regression test. |
