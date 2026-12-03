# Explicit age basis and child school information

Status: implemented locally. Native visual verification and production rollout are pending.

[Side-by-side mobile comparison](previews/app-school-eligibility.png) shows the child settings, event detail, and recommendation states at 390 px. The current column reconstructs the existing layout from source with sample data. The proposed column shows the optional grade field and the eligibility notice. The user approved the layout and asked to remove the next-school-year reminder from child settings. Keep only the school-year label next to the field, and show the separate confirmation prompt when an answer is stale. The rendered preview was inspected for text wrapping and visibility. Native capture and interaction checks remain pending.

Follow-up to [event age eligibility](events-age-eligibility.md). This plan replaces its completed-years-only assumption and its exclusion of grade-only events from personalized picks. The plan and visual direction were approved before implementation.

## Agreed behavior

- Store organizer-stated year ages with `age_year_basis`: `international` (만 나이), `korean_counting` (세는나이), `calendar_year` (연 나이), or `unspecified`. No year bounds means a null basis. Never infer the basis of bare `8세` from convention or the event's location.
- Allow unspecified-basis events in personalized recommendations with a visible confirmation notice. Unknown eligibility must never become a positive age-fit claim. A known failure of another required condition still excludes the event for that child.
- An unspecified basis does not itself prevent `needs_recheck=false` after required source checks/search are documented and all other completion criteria pass. Apply this change to the known-event recheck job; preserve its evidence gate and startup PR check.
- Ask optionally for school status when adding a child and in child settings. Offer not yet in elementary school, elementary grades 1–6, beyond elementary school, and other/not applicable. Unanswered is distinct from every explicit status.
- Save the school year with the answer. Ask for confirmation annually; never automatically promote the child. Treat outdated answers, and answers for a different school year than the visit, as unknown. Unknown grade requirements can appear in recommendations with a confirmation notice.

## Data and behavior changes

### Events and ingestion

- Add nullable `age_year_basis` to the database and catalog, and optional nullable `ageYearBasis` to API/admin/app types. Validate the four values and the bound/basis relationship after merging patches. Omitted fields preserve existing values; explicit clearing of all year bounds clears the basis. For legacy incoming records with year bounds and no basis, normalize to `unspecified`; an explicitly null basis with non-null bounds is invalid in new writes.
- Propagate through import, repositories, admin edit form, crawler extraction, refresh proposals, evidence validation, reviewed SQL and replay checks. Audit existing year-bound records against available source evidence, recording the audit; use `international` only where supported, otherwise `unspecified`. Do not reinterpret existing month or grade values.
- Use inclusive integer endpoints across all age fields. Share qualifier handling between single-unit and mixed-unit parsing, fixing the reviewed `36개월~만 8세 미만` defect to produce month minimum 36, year maximum 7 and international basis. Preserve original wording in source evidence/summary. Do not structure alternatives or incompatible age bases as a conjunction; retain their wording for review.

### Child profiles and synchronization

- Add nullable `schoolStatus`, `elemGrade`, and `schoolYear` to child storage, API contracts, local persistence, create/update forms and profile synchronization. `schoolStatus` values are `pre_elementary`, `elementary`, `post_elementary`, and `other`. Only elementary permits and requires grade 1–6. An answered status requires a school year; an unanswered status clears the dependent fields. Validate updates on the merged child record.
- Default school-year convention is March 1 through the last day of February in Korea time, identified by its starting calendar year. Label the selector with the year to avoid confusing January/February with the next school year. This is a product convention, not an inference of actual school enrollment.
- Preserve existing users and skip behavior. On the first relevant profile/recommendation visit after an answer becomes stale, show a non-blocking confirmation prompt linking to child settings. Dismissal suppresses that prompt for the current school year on that device; settings continue to show the stale state. Unanswered profiles are not forced through annual confirmation. Parents can edit or clear the answer at any time.
- Include school fields in the explicitly constructed onboarding payload. A failed remote save must show failure and retry, and must not leave the UI claiming a confirmed server save. Preserve the editable draft for retry. Local-only profiles may save locally with the existing synchronization flow.
- When creating recommendation snapshots, inherit the saved school tuple by child ID if the submitted child omits school fields. Treat an explicitly cleared tuple as unknown and validate supplied tuples atomically. Preserve historical session snapshots rather than retroactively substituting current grades.
- Do not infer enrollment from birthday. `other` means unknown grade eligibility; fresh pre/post-elementary answers are known mismatches for elementary-grade restrictions. All statuses become unconfirmed outside their saved school year.

### Matching, APIs and display

- Evaluate completed age from birthday; evaluate calendar-year age as visit year minus birth year and counting age as that result plus one. Use Korea calendar dates consistently. Preserve existing completed-month semantics. Do not convert counting/calendar-year bounds into fixed month thresholds.
- Carry birth date and school context through server recommendations and app fallback. Use an internal three-way result: match, mismatch, or unknown. Intersect all independently stated requirements. A mismatch takes precedence; otherwise any unresolved requirement produces unknown. Unknown entries remain recommendation candidates with mandatory cautions. Preserve the current ranking factors without adding a confidence penalty, and preserve existing handling of events with no eligibility information at all.
- Keep existing multi-child grouping and shared visit-date semantics. Evaluate January 1, birthdays and March 1 within visit windows; split intervals where needed so a known mismatch portion cannot be presented as a matching visit. Preserve disjoint valid windows rather than merging across an excluded gap. A shared option requires overlapping non-mismatch dates for every selected child and carries any relevant uncertainty notices.
- Replace single internal attendance intervals with interval sets carrying certainty per interval. Intersect these sets across selected children and remove intervals containing only closed days. Select the earliest remaining interval for the existing displayed visit range; derive notices from that selected interval, never from an unrelated eligible interval.
- Keep legacy `childAgeMonths` search clients working. Add optional `childBirthDate` to event search for accurate year-basis matching; when present it is authoritative and the app stops sending the redundant month value. Month-only callers cannot establish counting/calendar-year eligibility and retain those events as unknown. Grade restrictions remain visible in browsing; personalized recommendations use saved school context.
- Event browsing age checks use today's Korea date, matching the existing current-age intent. Date overlap filters do not change this reference date. Personalized recommendations separately evaluate the requested visit window.
- Show `만 8세`, `세는나이 8세`, `연 나이 8세`, or `8세 · 나이 기준 확인 필요`, with equivalent range labels. Continue explicit grade labels. Carry uncertainty through deterministic and generated recommendation reasons, response validation and app display so an LLM cannot remove a required caution or invent an eligibility match.

## Verification and rollout

- Main agent implements after approval. A separate reviewer checks this plan against the code; a separate verifier checks the resulting diff and runs focused suites. No external posting or deployment is part of planning.
- Before implementation, use Product Design's audit skill to inspect matching current/proposed images for child add/edit and an uncertain recommendation/detail state. Check skipped, fresh, stale and dismissed states, Korean label wrapping, narrow screens and larger text. Present the comparison for approval; after implementation inspect rendered UI again. The user approved the preview with the shorter school-year label. The current column was reconstructed from source because a native device was unavailable. Native inspection remains pending.
- Test all four bases, bare ages, inclusive/exclusive limits and mixed month/year bounds. Cover January 1, birthdays, leap-day births, March 1 and visit windows spanning these boundaries. Test multiple children, definite mismatch plus unknown, grade-only events with known/unknown/stale status and disjoint/shared date windows.
- Test optional school entry and clearing, old local/API records, synchronization across sign-in and devices, annual prompt dismissal, stale future visits, and existing-user compatibility. Test crawler evidence and known-event completion with unspecified basis, import omission/null behavior, admin validation, SQL replay/conflict rollback and untouched fields.
- Run relevant Python, server, admin and app checks plus type checks/builds. Separate new regressions from previously reproduced failures. Confirm every recommendation path preserves required notices and never labels unknown eligibility as verified.
- Deploy additive schema migrations before server readers/writers. Audit/backfill existing year values before enabling basis-aware matching. Release updated server and app behavior in a coordinated rollout; old app versions assume completed years, so new non-international year values must not be exposed to those consumers. Use an explicit eligibility version on event requests. Upgraded clients request version 2; legacy event responses omit non-international year bounds while retaining source wording. Recommendations already return IDs, reasons and cautions, so the same session response is safe for both app versions. Event detail hydration uses the version negotiated by the client. Server matching always uses canonical stored values. Include response-version separation and legacy-client tests. Child profile fields remain additive; older clients omitting them must preserve saved values.
- Apply capability handling to event list and detail. For legacy event detail, prepend a response-only summary notice containing the stated age requirement and basis; legacy cards may omit the badge but must not show a false completed-age label. Do not persist this presentation prefix or duplicate it in stored summaries. Verify these views with legacy fixtures and retain mandatory recommendation cautions.

## Assumptions and stage ownership

School-year convention, enum names, non-blocking annual prompt details, unchanged ranking factors and client capability handling above are proposed implementation defaults. No general age/grade inference, mandatory profile completion, automatic promotion, or change to child billing/counting is included.

The main agent owns planning and implementation; `grill-with-docs` supports requirements. Product Design audit owns the visual-review method. Independent plan review and verification use repository guidance without an additional skill unless needed. Save any further decisions here and link the follow-up from the original plan.

| Workflow stage | Agent | Plugin / skill used | Model used | Reasoning level | Evidence |
| --- | --- | --- | --- | --- | --- |
| Plan | /root | grill-with-docs; Codex running summary | Unknown | Unknown | Read skill and existing eligibility plan, parser, domain matching and child profile contracts. User chose inclusion with notices, optional grade entry in both forms, and annual confirmation. |
| Review the plan | /root/age_basis_plan_review | None; Codex running summary | Unknown | Unknown | Read-only review identified school snapshot precedence, legacy display/version negotiation, search reference date, interval sets, and failed saves/onboarding payload. Main agent added explicit decisions and acceptance checks for each. Visual comparison remains pending. |
| Implement | /root | None | gpt-6.2-sol | Unknown | Confirmed by runtime metadata. Implemented schema, ingestion and review evidence, profile entry and synchronization, date-aware matching, and legacy event response handling. |
| Verify | /root/age_basis_verify | None | Unknown | Unknown | Independent checks covered January 1, March 1, leap-day matching, snapshot compatibility, evidence gating, legacy redaction, and ephemeral PostgreSQL migration constraints. The main agent addressed findings about partial updates, search enforcement, mixed parsing, and fallback dates. |
| Verify | /root | None | gpt-6.2-sol | Unknown | Confirmed by runtime metadata. Ran Python and server tests, app tests and type checks, admin build, and offline SQL replay. Android device listing returned no attached devices. |

## Catalog and rollout evidence

Both tracked catalogs had zero rows with year bounds at review time. No source-specific catalog updates were needed. The migration conservatively backfills any database-only year bounds to `unspecified`. Verify its impact in the target environment before rollout. No production migrations were run.
