# Reuse venue amenities in catalog jobs

## Outcome

Maintain one reviewed venue profile file seeded from reusable facts in permanent and dated outings in `server/data/events.json`. Both permanent and dated events can receive known amenities from the same confirmed location. Parents see useful venue details while event-specific restrictions retain priority.

## Format and seed

- Add `data/discovery/venue-profiles.json` with a schema version and profiles with a stable venue ID, reviewed name-and-address aliases, source event IDs and evidence URLs where available. An alias represents one specific visitor location, including a branch or building when needed.
- Review the nine of 188 permanent rows that have at least one amenity field. Use the permanent event marker pair defined in the crawler. Store `parking`, `nursing_room`, `stroller_friendly` and their three detail fields. Preserve true, false and unknown where supported. A legacy flag needs distinct evidence when the associated detail establishes only storage or rental. Keep the museum profile's stroller access unknown if that is the only evidence.
- Reconcile duplicates through reviewed aliases. Two entries for the National Museum of Korea Children’s Museum may share a profile once their visitor location is confirmed. The two Jayang 4-dong Kids Café branches require separate identities despite sharing an address. If source rows disagree, keep the disputed fact unset pending review. Exclude operating hours, admission, price, reservations, recommended age and other event-specific information in this version.

## Job integration

- Load and validate the profile file once per discovery refresh or source-URL recheck. Normalize formatting for exact alias comparisons using the existing catalog text normalization where suitable. Require a unique match using venue name and address, or an explicitly reviewed event identity for records whose location is incomplete. Never match on title, street address alone, fuzzy similarity or a parent institution. A supplied name or address that conflicts with a matched record blocks inheritance.
- Apply inheritance to the event after existing catalog and current source facts are combined, before producing the event diff. Fill only blank values, preserving explicit false and nonblank details. For each flag/detail pair, skip inheritance if the event and profile have conflicting flags or the event has its own detail and no flag. A profile detail with unknown availability must not be appended to an explicitly negative event flag. A fresh event flag that conflicts with carried-over details must leave only the event-compatible details.
- Enrich events touched by the current job. For source-URL recheck, enrich only successfully matched, accepted results after evaluating the official evidence. Profile facts do not change recheck completion. Emit catalog diffs and SQL with profile ID, inherited fields and source evidence in the review report. Keep per-event provenance in the catalog for inherited fields, so a later venue change can remove the inherited values without removing explicit event facts. A fresh event observation takes ownership of its field. Preserve legacy facts of uncertain origin on a venue change and report them for review.
- Repeated runs with identical inputs yield no new assignments. Jobs read the profile file without rewriting it. Corrections to already-populated events after a profile edit use reviewed catalog edits.
- Guard existing-row inheritance in generated SQL against a stale catalog snapshot. Compare the live row's event and venue identity and both fields of each affected amenity with the reviewed baseline using null-safe comparisons. Accept the already-applied result on replay. Abort before any writes on divergence so a database-only edit cannot be replaced by a profile default. Keep the existing insert and publication behavior.
- Use the existing catalog and SQL fields. No Prisma or app changes are needed. Treat an invalid profile file or duplicate aliases as an input error before writing artifacts. A valid empty profile file keeps current job behavior.

## Acceptance and verification

- The Children’s Museum profile can fill parking, nursing and stroller storage for an exact dated event match. The storage note does not create a stroller-access badge. A dated event's confirmed parking denial or stroller restriction prevents contradictory profile details from being copied.
- Shared addresses, missing or mismatched venue identity, and ambiguous aliases cannot leak facts from another location. Explicit false values, event notes and existing nonblank details survive a refresh and recheck.
- Test seed validity, both job entry points and their generated SQL, no-op replay, and the behavior of fresh official facts. Use disposable PostgreSQL to verify that a database-only edit causes an atomic abort. Run the crawler suite and inspect the generated catalog diff.

## Model usage

| Workflow stage | Agent | Plugin / skill used | Model used | Reasoning level | Evidence |
|---|---|---|---|---|---|
| Plan | Main | grill-with-docs | gpt-6.2-sol | Unknown | Runtime metadata. Reviewed permanent event markers, profile seed counts, shared-address examples and refresh/recheck paths. |
| Review the plan | profile_plan_review | None | Unknown | Unknown | Independently identified database drift, stale inherited facts after venue changes, accepted-recheck boundaries and legacy stroller evidence. Added explicit guards and verification criteria. |
| Implement | Main | Codex Hyper | gpt-6.2-sol | Unknown | Runtime metadata. Seeded eight venue profiles and implemented both job integrations, provenance, review reporting, and guarded SQL. |
| Implement | profile_sql_review | Codex Hyper | Unknown | Unknown | Read-only investigation of replay, ownership, live database drift, and source normalization. |
| Verify | verify_venue_profiles | Codex Hyper | Unknown | Unknown | Independently reproduced and confirmed the fix for an event's new parking closure overriding its inherited availability. |
| Verify | Main | Codex Hyper | gpt-6.2-sol | Unknown | Runtime metadata. Ran the crawler suite and disposable PostgreSQL checks for replay, venue moves, and atomic conflict rejection. |


## Implementation results

Eight profiles were seeded from the nine amenity-bearing permanent rows. The two Children’s Museum names share a profile, and storage-only or rental-only source notes did not supply a positive stroller access flag. A local catalog dry run found 31 exact matches, including 22 dated records. Seven would receive field updates if all matches were submitted to enrichment before date filtering. Actual jobs process their current eligible input. The profile file is tracked and can be reviewed independently of job output.


### Dated catalog expansion

The registry now has 14 profiles. Six were added from dated outings at Sejong Center, 아이들극장, Jungnang Library, Yeongdeungpo Art Square, Seoul Museum of Craft Art and the Hanseong Baekje Museum main building. The DIMA exhibition supplied a second exact alias and evidence for the existing 서울백제어린이박물관 profile. Reusable parking locations, building access, storage, rentals and nursing room locations were drawn from the reviewed catalog. Performance parking discounts, auditorium-specific elevator restrictions and ticket rules remain event facts.
