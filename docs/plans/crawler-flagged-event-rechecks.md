# Flag known events for discovery rechecks

## Scope

Implement this before deduplicating native collector requests. Git's event catalog supplies the flag to Hermes. Add boolean `needs_recheck` to the events table with default true via Prisma migration. Treat absent catalog flags as true. Explicit false skips automatic detail-page and poster rechecks for known events. An operator can request another check by setting the flag to true in `server/data/events.json`. New event discovery continues under the existing budgets. The flag governs Hermes discovery extraction. Native collector requests remain part of step 2.

## Implementation and acceptance

1. Apply the flag during queue construction, including catalog-matched search hits, review entries and registered aliases. Track known identities independently of eligibility so fresh and backlog hits cannot reopen a completed event. Match by existing ID and identity rules. Keep unresolved leads and new editions eligible. Reject non-boolean flags. For a URL shared by several records, check it if any mapped record needs a recheck and evaluate completeness separately for each record.
2. Clear the flag only after an accepted, evidence-backed recheck verifies applicable age, price, booking requirement and status, venue, schedule and a meaningful description. Explicit official values such as free or all ages qualify. When the official source says reservations are unnecessary, record that evidence and treat booking status as inapplicable. Preserve verified values on incomplete checks and fetch failures. Use supported fields and evidence, with an explicit representation for verified conditions that lack a catalog field. If the evidence cannot establish completeness, keep the event eligible.
3. Derive the flag in Python from accepted evidence, rather than accepting a model-supplied boolean. Preserve the catalog field across refreshes. Generate the matching SQL assignment even when the flag is the only changed field. New events start eligible unless the accepted evidence meets the same requirements. Preserve draft inserts and ordinary publication behavior. Audit catalog import and initialization paths for flag preservation. Apply the migration before the generated SQL.
4. The main agent implements after approval. An independent verifier checks queue aliases and pending paths, absent/true/false flags, incomplete and complete evidence, flag-only SQL, Prisma schema, and the relevant Python and server checks. Use offline fixtures and avoid live DB writes.

## Shared URLs and deferred leads

Skip a URL-only hit when all matched editions are complete. A distinct source event ID or an explicit edition designation in a listing can identify a new lead at that URL. Keep that identity alongside the URL during deduplication, deferral and checkpoint reload. Read legacy URL-only checkpoints using the same URL-only rule. A listing signal authorizes extraction. Changing a particular record requires official evidence for that edition. When identity is ambiguous or retrieval fails, preserve the existing flags and identify the unresolved edition or fact in the review report.

Filter completed hits before allocating the existing queue budget. Count detail-page and poster requests separately from listing searches so verification measures the work this change actually saves.

## Offline acceptance tests

- **Checkpoint replay.** Run 1 sees a bare repeat for a completed 2026 festival and a listing explicitly announcing its 2027 edition at the same URL. Defer the new lead. On run 2, reload the checkpoint and select only the 2027 edition. Assert that edition-specific evidence updates only its record. Repeat with ambiguous evidence and a failed fetch, checking the flags and report in both cases.
- **Discovery budget.** Supply ten completed repeat hits and twenty distinct new leads with twenty slots available. Select all twenty new leads. Completed repeats consume zero slots and trigger zero detail-page or poster requests.
- **Manual reopening.** Set a completed record to true in the catalog. Verify the required facts, including official walk-in eligibility explicitly stating no reservation is needed. Check the catalog flag and generated SQL, then replay the lead and confirm the next run skips extraction.

## Model usage

| Workflow stage | Agent | Plugin / skill used | Model used | Reasoning level | Evidence |
| --- | --- | --- | --- | --- | --- |
| Plan | /root | grill-with-docs | gpt-6.2-sol | Unknown | Runtime model metadata and agreed requirements. |
| Review the plan | /root/recheck_plan_review | None | Unknown | Unknown | Independent reviewer identified requeue paths, shared URLs and editions, strict boolean checks, native scope, completeness evidence, and import preservation. These are incorporated above. |
| Review the plan | /root/ada | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed shared URL identity. |
| Review the plan | /root/grace | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed retry and replay. |
| Review the plan | /root/hypatia | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed ambiguous evidence. |
| Review the plan | /root/florence | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed manual reopening and booking applicability. |
| Review the plan | /root/alan | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed indistinguishable annual editions. |
| Review the plan | /root/seymour | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed budget allocation. |
| Review the plan | /root/rubric | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed rubric scoring. |
| Review the plan | /root/bias | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed bias review. |
| Review the plan | /root/coverage | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed coverage review. |
| Review the plan | /root/gate | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed implementation gates. |
| Review the plan | /root/perf | Codex Council | gpt-6.2-astra | low | Agent dispatch settings. Reviewed performance review. |
| Plan revision | /root | None | gpt-6.2-astra | Unknown | Runtime model metadata. Incorporated Council findings and offline acceptance tests. |
| Implement | /root | None | gpt-6.2-astra | Unknown | Runtime metadata. Implemented queue, checkpoint, evidence checks, schema migration, SQL, import, and prompt changes. |
| Verify | /root/verify_rechecks | None | gpt-6.1-terra | medium | Dispatch settings. Server typecheck passed. Server tests passed 70 with one PostgreSQL integration skip. Flagged URL blocking, durable review identity, and standalone publication issues. Addressed in implementation. |
| Verify | /root | None | gpt-6.2-astra | Unknown | Full Python suite passed. Checked legacy and new defaults and flag updates using an isolated in-memory PostgreSQL engine. |
