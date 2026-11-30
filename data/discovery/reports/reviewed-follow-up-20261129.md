# PR #4 follow-up: reviewed corrections and visit conditions

## Current scope — application/server runtime reverted

At the operator’s request, app UI and server API/recommendation/admin/import implementation changes have been reverted to pre-feature commit `42b0cdd`. Prisma schema/migration, reviewed data, incremental SQL and crawler data-preservation safeguards remain. The stored notes/policy are **not displayed or evaluated by the app/server code in this PR**; consuming them belongs to a separate application/server task. No live DB rollback or column removal is performed. Feature implementation/verification notes below are historical evidence, not current functionality.

## Application order — operator only

The original `refresh-d1f117f14b9141c9ab4f8b75f6a9aa32.sql` has already been applied. **Do not run it again.** It is unchanged by this follow-up.

1. Deploy the additive Prisma migration `server/prisma/migrations/20261129160000_event_visit_conditions/migration.sql` through the normal migration workflow. It adds `visit_notes TEXT[] NOT NULL DEFAULT '{}'` and nullable `visit_policy JSONB`. This must precede the API version that reads these columns.
2. Review and manually execute **only** `data/discovery/reports/reviewed-follow-up-20261129.sql`. This is a new `BEGIN … COMMIT` transaction: **5 existing-row updates and 2 new draft inserts**, no archiving or deletion. The new data relies on the migration above.
3. App/server feature deployment is out of scope and reverted. A separate implementation must consume the stored notes/policy before users see them or recommendations evaluate them. No automatic deployment, merge, live DB connection or live SQL execution was performed by this work.

### Operator projection reconciliation

The operator supplied the actual five-row projection after an expected-old guard failed. Both DIMA and Christmas Carol descriptions were manually populated; they are preserved, not overwritten. The Carol display title is also mirrored from the operator projection. Existing-row `last_checked_at` is not part of this correction and is never assigned or asserted: the three native rows retain `2026-08-05`, while DIMA/Carol retain `2026-11-26`. Source verification dates remain documented in evidence, not forcibly written over DB metadata. Images remain outside all correction assignments. All 24 actual corrected fields keep their original fail-closed checks.

### Transaction guarantees

- Declared before-values are from PR #4 catalog commit `42b0cdd03020367fdb6c27ccd656be0eb8b8658b`, **not a current production database read**.
- Table-level write serialization plus fail-closed preconditions protect event ID/source/source ID/sequence and every changed column. A field must equal the reviewed old or intended new value. Missing rows, unrelated admin edits, ID collisions, source-identity collisions or sequence collisions raise an exception and abort the whole transaction.
- If a guard fails, issue `ROLLBACK` in the SQL client and inspect the reported record; do not remove guards or substitute a new identity to force application.
- Exact replay adds no duplicate rows and does not churn timestamps. Replaying after a new draft was manually published preserves its publication status. Existing status/image/admin fields are never assigned.
- New sequence numbers are deliberately guarded, not silently renumbered if the DB advanced since the baseline. Such a conflict needs a separately reviewed correction.
- Strong guards are an intentional exception to the ordinary crawler SQL generator's simpler DML convention. The ordinary generator is not weakened.

## Reviewed data scope

Full field-by-field before/after and source quotes: `reviewed-follow-up-20261129.json`.

### Existing records

- **DIMA** (`discovery-0a10016b02f715da5917c5ed`): keep existing identity, venue, address, dates and source URL. Add free admission and notes separating special-exhibition booking from permanent-hall entry. The operator already filled the production summary manually: preserve it verbatim, without any summary assignment or old-value assertion in this correction. Mirror the operator-provided description in the Git catalog only. Add the alternate official exhibition URL to identity aliases, not a duplicate row. Sources: [opening notice](https://baekjemuseum.seoul.go.kr/dreamvillage/board/notice/index.jsp?boardid=SDM0401000000&mmode=content&mpid=SDM0401000000&skin=notice&pid=23671), [exhibition](https://baekjemuseum.seoul.go.kr/m/module/index.jsp?boardid=a&code=DP&mmode=content&mpid=SMM0203000000&pid=23675), [Seoul article](https://mediahub.seoul.go.kr/archives/2020125). Use the exact URLs in the manifest as authoritative provenance.
- **Seoul Water Recycling Experience Center general admission** (`seoul-family-venues-8f6e028cdf48`): this is NOT the grade-5+ group tour. Free admission and adult accompaniment remain. Remove unsupported numerical age bounds/infant-target tag; do not interpret unknown age as prohibited admission. Conditional remaining-capacity walk-in is represented by notes/policy and a nullable booking-required flag, not guaranteed no-booking admission. The earlier review's group-tour cached ID is absent from the actual PR #4 catalog and is not patched. [General admission](https://swr.or.kr/museum/cpage/contents/C0002.do?menu_cd=C0002), [separate group tour](https://swr.or.kr/museum/cpage/contents/C0017.do?menu_cd=C0017).
- **National Museum of Korea Children's Museum general admission** (`seoul-family-venues-0563099e15b4`): notes explain target ages 5–9 versus admission eligibility, infant reservations, adult accompaniment, timed sessions and dated closure/late-entry changes. Unverified hard 0–144-month bounds and infant-target tag are removed; target ages never create hard eligibility. Preserve free/online booking/guardian facts. [Visitor guide](https://www.museum.go.kr/CHILD/contents/C0102000000.do), [booking guide](https://www.museum.go.kr/MUSEUM/contents/M0104010000.do).
- **Seoul Children's Museum / 서울상상나라** (`seoul-family-venues-7c152da04a57`): enrich fee text and conditional booking/guardian/hours notes; preserve existing identity and description. 36 months is a fee threshold, not an admission minimum. Existing numeric eligibility was not newly verified by this fee evidence. [Official admission](https://seoulchildrensmuseum.org/reservation/viewAdmission.do).
- **Christmas Carol** (`discovery-ecb08e737059b0e653dab24e`): existing venue already correctly says Sejong M Theater; no location replacement. Add R/S prices while preserving the operator-written synopsis and title verbatim; no summary/title SQL assignments or assertions. Replace inaccurate 60-month approximation with explicit structured birth-year maximum 2021 plus visible evidence-document requirement. [Performance](https://www.sejongpac.or.kr/portal/performance/performance/performTicket.do?performIdx=36793&menuNo=200320), [organizer synopsis](https://sejongpac.or.kr/portal/bbs/B0000065/view.do?menuNo=200568&nttId=50066&pageIndex=1).

### New drafts

- **Baby Shark in Yeongdeungpo** (`discovery-117f6b85d4af9732ab01d135`): verified exact venue/address from official district guide, 12-month minimum, regular ticket price ₩80,000, participatory synopsis. Unknown inventory and no inferred universal booking/guardian mandate. Notes cover one ticket per person, sensory effects, conditional walk-up sale and session exceptions. [Ticket notice](https://facility.ticketlink.co.kr/help/notice/66238), [district venue](https://www.ydp.go.kr/www/contents.do?key=5932), [organizer](https://www.thepinkfongcompany.com/news/pr/293).
- **Secrets of Wood** (`discovery-1368581bd84639764ed13139`): distinct dated exhibition, not a duplicate general Gongyemaeul facility. Free/online reservation/guardian required, full exhibition dates. Calendar-year eligibility and sibling exceptions remain qualified in notes; no invented month-based bounds or 2027 policy. [Exhibition](https://craftmuseum.seoul.go.kr/exhibit/plan/view/199), [visitor guide](https://craftmuseum.seoul.go.kr/chimsm/introduce), [dated weekly conditions](https://craftmuseum.seoul.go.kr/chimsm/exhibit/plan/view/203).

**Excluded:** Family Life workshop, Gongyemaeul general facility and all other previously deferred events. Original expired rows are not restored or archived again. No live seat availability was asserted.

## Historical visit-condition feature contract — implementation reverted

- `visit_notes` is curated display text. App detail displays a clearly titled **방문 전 확인** section above the introduction; absent/empty notes render no empty panel. Uses existing token colors/spacing and readable wrapping, not icon-only warnings.
- `visit_policy` is a validated, versioned JSON object. V1 supports explicit `admission.birthYearMax`, separately stored `targetAgeYears`, booking modes, adult accompaniment, exact `closedDates` and confirmation prompts. It does not attempt school-grade, sibling-count, guardian-count or calendar-year exception matching from free text.
- Known birth-cohort mismatch excludes a child/event pairing; verified cohort eligibility takes precedence over an inaccurate fixed-month approximation. Recommended target ages never establish admission eligibility. Unknown hard-age eligibility retains the existing recommendation exclusion.
- Unverified booking/guardian/context conditions produce deterministic cautions; conditional walk-in never creates a guaranteed "no reservation" benefit. Unknown/malformed policy fails closed for personalized recommendations, rather than silently becoming unrestricted.
- Conditions apply to both rule-based and provider-assisted ranking because both use the same deterministic shortlist and result rendering. No new child private data is sent to a provider. Production API carries notes/policy from Prisma and JSON repositories to app detail.
- Admin API and importer validate explicit notes/policy with the same build-independent validator, expose them in responses/audits, preserve omitted values and support explicit clears (`[]` notes, `null` policy). This change does not add a visual admin editor. App mock recommendations exclude policy-bearing candidates until full parity and preserve note cautions. Native collectors do not author these fields; active discovery merge preserves curated notes and explicit draft status. Standalone normalize/publish rejects destructive regeneration of reviewed catalogs. The importer was tested with mocks and was not used to apply this correction.

## Verification

- Server baseline: 70 passed, 1 skipped. Final suite: 85 passed, 1 skipped, 0 failed; includes policy parser/import/admin round trips and dated-closure ranking.
- App detail: 16 passed. App TypeScript check passed. Full app suite has 10 existing App.test.tsx failures: same 10 on PR #4 baseline (176 passing) and this branch (184 passing including new detail/mock tests). These are not represented as a clean full app suite; open-handle warnings also exist on baseline.
- Python crawler + patch tests: 195 passed before this preservation fix; targeted patch tests after reconciliation: 9 passed using `PYTHONPATH=crawler:scripts python3 -m unittest discover -s tests -q`.
- SQL executed in **PGlite in-memory PostgreSQL/WASM only**, seeded from the declared 206-row baseline. All 12 check groups passed, including all 24 edited-field conflict/rollback cases (both manual summaries and existing-row last_checked_at are deliberately untouched), every untouched column on touched rows, normal apply, exact replay, subsequently published insert replay, DO-dollar-delimiter collision apply/replay, and identity/sequence collisions. Original SQL byte equality and generated SQL byte-for-byte reproducibility checked.
- Reproduce SQL verification: install `@electric-sql/pglite` in a disposable directory, then set `PGLITE_MODULE_PATH=<directory>/node_modules/@electric-sql/pglite` and run `node scripts/verify-reviewed-event-sql.cjs` from repo root. It never loads `.env` or opens a network DB connection.
- UI preview was browser-rendered and source/token based, not a native-device screenshot. Native visual approval/release validation remains a deployment-stage check.

## Remaining limitations

Source collectors can still refresh ordinary descriptive/age/price fields based on their own existing logic; this scoped manual correction does not redesign all source parsers. Review future crawler diffs for regression. Structured exception types beyond V1 are intentionally not inferred. Operator must confirm current DB state if fail-closed guards abort, and must release the app update for notes to be visible to users.
