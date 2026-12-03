# Preserve event age and grade eligibility

Follow-up planning: [explicit age basis and child school information](events-age-year-basis.md) proposes extending year-age semantics and matching grades from optional child profiles. The original implementation record below is preserved.

## Requirements

Store eligibility in the unit stated by the organizer. Keep the existing nullable `age_min_months` and `age_max_months` fields. Add nullable `age_year_min`, `age_year_max`, `elem_grade_min`, and `elem_grade_max` fields. Use completed years for explicit full-age requirements and elementary grades 1–6 for enrollment requirements. Both ends of a stated range are inclusive. A missing bound is open-ended.

The first release displays grade requirements and leaves the child profile as it is. A child whose grade is unknown can still see grade-only events. Where a recommendation would otherwise claim eligibility, surface the grade restriction for the parent to check. Age filters continue to apply to explicit month and year requirements.

Preserve ambiguous age wording in the summary. This includes bare ages whose basis cannot be established, birth-year rules, and eligibility expressions that the fields cannot represent, such as alternatives across grades and ages. Keep a numeric constraint only when the source establishes it independently. If the organizer explicitly requires both a grade and an age limit, retain both and apply the age limit where the app knows the child's age.

## Implementation

1. Add the four columns through an additive Prisma migration. Propagate the values through the catalog import, JSON and Prisma repositories, API responses, and admin event write and read paths. Add labeled inputs to the existing admin event form so operators can enter or clear each new constraint. Use optional fields for existing clients and records. Validate nonnegative age bounds, grades 1–6, and minimum/maximum order. Distinguish a missing patch field from an explicit clear.
2. Update native normalization, discovery extraction, dedicated rechecks, and SQL generation. Evidence for an explicit month or year range populates that pair. Elementary-school wording maps to grades 1–6, and grade ranges map to their stated endpoints. For a verified change of unit, permit clearing the old values when the evidence shows they were inferred. Reject unsupported clears. Preserve accepted eligibility fields across rediscovery, import and refresh.
3. Use one eligibility policy across server search, recommendations, and the mobile fallback. For a child with a known age in months, compare that value with explicit month bounds and compare completed years with explicit year bounds. Apply both if both are supported constraints. Keep grade-only events visible in browsing and age-filtered search. Preserve the existing recommendation policy for age-targeted picks: grade-only events stay out of top picks when children are selected. On any recommendation that is otherwise shown, display the grade requirement and avoid claiming full eligibility when the child’s grade is unknown. Update the recommendation policy and reason tests. Preserve each entry point’s existing treatment of rows without any structured eligibility. Apply the bounds at the same reference date each entry point already uses. In visit-window recommendations, intersect the explicit age bounds with the eligible visit dates using the existing birthday-aware interval logic, including birthdays during a multi-day event. Preserve the common eligible visit window when multiple children are selected.
4. Extend the existing age label on event details, cards, and recommendation views. Show Korean labels such as `만 7~12세`, `초등학교 1~3학년`, and `초등학생 대상`. Preserve the existing label for legacy month values. Compare the same event detail state at 390 px in the [current and proposed preview](previews/app-event-age-eligibility.png). The preview is rendered from the existing layout and catalog record. Check long and combined requirements at the actual mobile display size.
5. Migrate **기록으로 보는 우리 가족 이야기** to elementary grades 1–6 and explicitly clear the inferred 84–144 month range in the catalog and matching reviewed SQL. Preserve the guardian rule and the completed recheck flag. Keep other legacy month ranges until source-backed review identifies which values were inferred. Deploy the additive migration before any writer produces rows or SQL using the new columns.

## Acceptance and verification

- A first grader who is still 6 can find a grade-only event and see its grade requirement. A child aged 12 years and 11 months passes an explicit maximum of 12 years. A maximum of 144 months still uses existing month semantics. A recommendation for an event spanning the child’s birthday uses the eligible part of the visit window. Cover leap-day and end-of-month birthdays and a shared outing with multiple children.
- Explicit age or grade ranges, single endpoints, all elementary grades, and ambiguous or mixed wording are exercised in crawler fixtures. Wrong types, reversed ranges and out-of-range grades are rejected. Evidence-backed unit changes survive repeat refreshes and emit SQL with the necessary null assignments.
- Old catalog rows and API consumers continue to work. Test import, both repositories, admin saves, server and app filtering, and recommendations with known and unknown eligibility. Extend the reviewed SQL verification fixture with the migration and the new numeric columns. Verify replay safety, rollback on conflict, and preservation of untouched fields in an isolated database.
- Visually compare the same event card and detail screen before and after. Check that Korean labels fit on narrow screens and with larger text, and distinguish explicit age limits from grade requirements. Verify rendered results before delivery.
- The main agent implements after plan approval. An independent verifier runs relevant crawler, server, admin, and app checks and records any gaps.

## Model usage

| Workflow stage | Agent | Plugin / skill used | Model used | Reasoning level | Evidence |
| --- | --- | --- | --- | --- | --- |
| Plan | /root | grill-with-docs | gpt-6.2-sol | Unknown | Runtime model metadata. Confirmed the first-release grade display scope and traced catalog, API and app consumers. |
| Review the plan | /root/eligibility_plan_review | None | gpt-6.1-sol | medium | Agent dispatch settings. Identified visit-window matching, grade-only recommendation policy, and SQL fixture gaps. All three are addressed in the plan. |
| Implement | /root | None | gpt-6.2-sol | Unknown | Runtime model metadata. Implemented nullable eligibility columns, ingestion, event and recommendation rendering, and the reviewed workshop correction. |
| Verify | /root/eligibility_verify | None | Unknown | Unknown | Independent checks reproduced the existing app failures on clean HEAD. PGlite verified workshop SQL and constraints. Flagged import, admin patch validation, and Korean range parsing gaps. Main agent addressed each. |
| Verify | /root | None | gpt-6.2-sol | Unknown | Runtime model metadata. Verified crawler and server suites, admin build and focused tests, React Native detail rendering, and reviewed SQL replay and rollback. Native device visuals remain pending. |
