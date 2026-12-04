# Event prices, amenities, and visitor guide

## Outcome

Parents scanning Explore can see the admission price category and confirmed available amenities. Opening a place explains the actual fees, schedule, access conditions, and facility locations. The supplied National Museum of Korea Children’s Museum record is the acceptance example. The existing [comparison preview](previews/app-museum-visitor-guide-preview.html) illustrates the direction. The final UI must also show stroller storage in the stroller detail row and preserve the separate locker instruction.

## Data and rollout

1. Add four nullable text columns to events in one additive Prisma migration: `operating_hours_text`, `nursing_room_details`, `parking_details`, and `stroller_details`. Store visitor-facing Korean text, with blank input normalized to null. Keep the existing three nullable amenity flags, price fields, address, venue detail, visit notes array, and versioned visit policy. Use visit_policy.targetAgeYears for the recommended age range.
2. Update catalog extraction schemas, instructions, reviewed-patch allowlists, JSON import/export, and admin write paths so new records can supply the four values and old payloads preserve reviewed values on update. Admin editors can enter and clear each new text field independently of the availability switch. Import explicitly supplied notes and policies and preserve them on omission. Extend the standalone crawler’s reviewed-record guard to protect records whose only reviewed guide data is one of the new texts. Test that case. Require source support for each value. A storage or rental statement alone cannot set stroller accessibility.
3. Review all populated visit notes in the catalog baseline used at implementation. The current local snapshot has 24 such records among 226 events. Prepare a reviewed, replay-safe backfill and matching snapshot changes. Move only explicit facts to their destination and preserve every remaining condition from mixed sentences. Skip ambiguous facts and flag them in the review. Guard against concurrent edits using expected field values, including the original notes. Deploy the schema before readers/writers that reference it, then apply the reviewed data patch through the normal release process.
4. Return optional camelCase counterparts through the Prisma and JSON repositories and public event API. List data must carry the three amenity flags. Detail data must carry the four texts, flags, address, venueDetail, visitNotes, and supported visitPolicy v1 values. Reuse the existing detail request currently consumed by useFreshCrowdingArea. Apply the fresh event to the guide from both entry points, retain the list snapshot on an offline failure, and preserve crowding 404 and stale-response handling. Verify only one detail request per opening. Handle missing data, old clients, and unsupported policy versions gracefully. This is a display change. Recommendation scoring and eligibility filters are outside scope.

## SQL deliverables

1. Check in a new timestamped Prisma `migration.sql` and the matching nullable Prisma fields. Prisma tracks this additive DDL through its migration history.

   ```sql
   ALTER TABLE public.events
     ADD COLUMN operating_hours_text text,
     ADD COLUMN nursing_room_details text,
     ADD COLUMN parking_details text,
     ADD COLUMN stroller_details text;
   ```

2. Check in a separate `data/discovery/reports/reviewed-event-visitor-guide-backfill.sql`. Generate its per-event updates and catalog snapshot from the same reviewed before/after values. Record the baseline and event identities. In one transaction, lock against concurrent writes and preflight all targeted rows using null-safe comparisons of the affected columns and notes. Accept either the reviewed starting state or the already-applied result. Abort with the event ID on a missing or divergent row. Update the four texts and residual notes only where reviewed changes exist, updating timestamps only on change.
3. Test both scripts in deployment order on a disposable PostgreSQL database. Compare the result with the reviewed snapshot, replay the data patch to verify zero changes including timestamps, and inject a divergent note to verify the whole patch aborts without partial updates. Record row counts and the museum before/after values for release review.

## App behavior

- **Price.** In Explore, recommendation cards, and the detail price tile, a paid event reads `유료`. In the detail guide, show `상세 요금` when a paid event has nonblank price text beyond the bare label. Preserve free and unknown behavior. A parking fee on a free-admission event belongs to its parking row.
- **Explore amenities.** Show compact, labeled stroller, nursing room, and parking icons only for true flags. Omit the row when empty. Let the group wrap on narrow screens. Include the amenity names in the card’s accessible description. Recommendation cards receive the price change only.
- **Guide rows.** Show operating hours, detailed price, guardian requirement, street address, venue detail, and amenities only when each has displayable information. Use the location pin for the address/location group, preserving both values when supplied. Hide an empty guide. For amenities, show the confirmed positive or negative status followed by any detail. With a null flag, show verified detail alone. Give nursing room, parking, and stroller distinct, recognizable icons with text.
- **Policies.** Render recommended ages as `권장 연령` alongside any explicit admission requirement. Preserve existing age units and age basis. Show supported admission birth-year limits as entry conditions. Use explicit v1 booking modes for required, recommended, capacity-dependent walk-in, and separate admission, preserving known reservation closures/limits. Use existing reservation/guardian fields when structured data is absent. A true guardian requirement gets a guide row. Unknown booking information must not produce a reservation exemption. Flag contradictory facts for catalog review.
- **Visit reminders.** In `방문 전 확인` inside the guide, show upcoming and same-day explicit closure dates (Korea time), confirmation reminders, and remaining visit notes in source order. Keep note text intact for legacy records. Remove exact repeated lines at display time. Resolve overlapping prose during reviewed backfill so exceptions survive. The app never parses prose to infer hours, fees, or amenity availability.

## Acceptance and verification

- **Museum.** Both price summaries and the detail tile show `무료`; no fee breakdown appears. Explore shows nursing room and parking. Detail shows the supplied street address, `09:30~17:20 · 하루 5회 · 회차당 80분`, `수유실 · 있음 · 상설전시실 1층 기념품점 맞은편`, `주차 · 가능 · 국립중앙박물관 유료 주차장`, and stroller storage with its availability still unknown. Preserve the session locker condition. Show the 5–9 recommendation, unrestricted admission age, guardian requirement, infant booking condition, and the dated cancellation change with both thresholds. Show the December 7 closure through that date.
- **Paid and sparse examples.** Using a reviewed paid record with actual prices, verify all three summary surfaces and a single detailed fee row. Exercise generic/empty price text, null/false/true amenities with and without details, unknown booking, missing address or venue detail, an empty guide, old JSON, and unknown policy versions.
- **Data checks.** Validate the migration on a disposable DB, backfill replay and stale-baseline rejection, residual notes, source-supported flags, admin round trip and preservation on unrelated saves, and list/detail agreement across both repositories. Run affected crawler, server, admin and app tests and type checks. Exercise the normal detail navigation path from each entry point.
- **UI checks.** Compare current and proposed Explore cards and detail guides at matching display widths and scroll positions. Check icon meaning, spacing, alignment, contrast, wrapping, accessible card announcements, and enlarged Korean text. Verify the paid example’s detail navigation. Resolve preview discrepancies before implementation approval. After implementation, verify with rendered app screens and record any platform gaps.

## Stage assignments and model usage

Main agent owns planning and approved implementation. A separate reviewer checks the plan against the repository. A visual reviewer uses Product Design audit for the comparison. A separate verification agent checks the implementation against the criteria above.

| Workflow stage | Agent | Plugin / skill used | Model used | Reasoning level | Evidence |
|---|---|---|---|---|---|
| Plan | Main | grill-with-docs | gpt-6.2-astra | Unknown | Runtime model instructions; requirements discussion, catalog snapshot, repositories and app entry points inspected. |
| Review the plan | plan_review | None | gpt-6.2-astra | Unknown | Reviewer reported runtime model and three gaps. Incorporated fresh detail reuse, guide-only crawler protection and explicit JSON import semantics. |
| Review the plan | visual_review | Product Design audit | Unknown | Unknown | Reviewer reported local tab unavailable and identified missing Explore comparison, ambiguous icons, date year and stroller placement. All four addressed in preview. |
| Review the plan | Main | Product Design audit, in-app browser | gpt-6.2-astra | Unknown | Localhost comparison rendered after file URL access failed. Inspected screenshots at 390 CSS px per mockup. Labeled nursing room and parking fit a single card row; stroller storage, paid parking and the street address are readable as distinct guide rows. Native rendering, enlarged text and screen readers await implementation. |
| Implement | Main | Codex Hyper | gpt-6.2-astra | Unknown | Runtime model instructions. Started additive migration, domain mapping, Prisma and JSON adapters, admin and import changes. |
| Implement | Main | Codex Hyper | gpt-6.2-sol | Unknown | Runtime model instructions. Completed app and crawler integration, reviewed catalog and transactional backfill, and added regression coverage. |
| Implement | catalog_read | None | Unknown | Unknown | Read-only per-event review of all 24 note-bearing records and remaining qualifiers. |
| Implement | paths | None | Unknown | Unknown | Read-only investigation of admin, import and crawler entry points, plus disposable PostgreSQL and replay requirements. |
| Verify | verify_guide | None | Unknown | Unknown | Independently ran SQL verifier and focused detail tests and checked museum JSON list/detail. Reported gaps in adult guardian wording, explicit false policy handling, and stroller rental evidence. All three corrected by the main agent. |
| Verify | Main | Codex Hyper | gpt-6.2-sol | Unknown | Runtime model instructions. SQL verified locally with PGlite. App typecheck and focused tests, server build and tests, admin build and tests, and crawler tests passed. Ten app tests failed identically on the archived baseline. Native layout and screen readers still need device verification. |


## Implementation results

The [schema migration](../../server/prisma/migrations/20261204000000_event_visitor_guide/migration.sql) and [reviewed data backfill](../../data/discovery/reports/reviewed-event-visitor-guide-backfill.sql) were exercised in disposable PostgreSQL. The 16 edited events matched the catalog snapshot. An immediate replay left every row and timestamp intact. Mixed before/after values and a concurrent note edit each caused an atomic abort.

The remaining eight note-bearing records have eligibility, booking, or program-specific dates and durations that do not establish general operating hours or venue amenities. The review retained them as notes. The catalog count was corrected from 227 to its actual 226 records so the importer and crawler can read the revised snapshot. Both SQL files are ready for deployment in the documented order.
