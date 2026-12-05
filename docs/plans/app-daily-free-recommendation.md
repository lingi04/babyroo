# One free recommendation per day

## Product contract

Give each authenticated account one successful recommendation per Asia/Seoul calendar day across all children and devices. Use the date of server acceptance. An unused day expires. After success, each additional successful recommendation costs the existing 10 credits. Preserve starting balances and purchase bundles. Opening history is free. A fresh retry uses the price displayed for that retry.

## App flow

Load server pricing on entry, foreground, purchase completion, retry and midnight rollover. Show “오늘 무료로 추천받기” even with zero credits. While that account’s free request is running, show its progress and allow reopening it. After free success show “10크레딧으로 추천받기” and “내일 다시 무료로 이용할 수 있어요”. At balances 0–9 offer the existing top-up. Show the price on the final submit action and retry action. Await current pricing before enabling either. Preserve questionnaire answers through top-up or a price refresh. Replace fixed retry cost wording in failure detail and push notifications. History shows the recorded actual cost.

## Server changes

1. Extend the authenticated pricing/status response with funding availability, applicable price, next KST midnight and pending session when applicable. Use server time and session ownership. Older clients retain their existing paid flow until upgraded. Roll out server before app.
2. Validate request and account before admission. For upgraded clients require the displayed funding choice and an account-scoped idempotency key. Replays of the same payload return its original session; conflicting payloads fail. A stale price returns refreshed availability and requires another tap. An in-flight free claim blocks another submission until resolved.
3. Within the session creation transaction reserve a unique (account, Seoul date) free claim tied to the session; save the accepted date, funding source and quote. For a paid submission reserve 10 available credits atomically against concurrent spending. Expose spendable balance consistently. Keep old sessions on their recorded or legacy billing path. Mirror behavior in the in-memory adapter.
4. In the Prisma terminal-update transaction verify running state and reservation ownership, then save results and settle once. A nonempty success consumes the claim or debits the paid hold. Failure, timeout or empty results release it. Keep notifications after commit. Guard a recovered session against late or duplicate worker writes. Recover accepted but undispatched sessions by redispatching with the same session ID, and terminalize abandoned work after a bounded deadline. Monitor oldest running reservation and reconcile orphaned holds before rollout.
5. Gate upgraded pricing and submission together. Keep settlement and recovery active for accepted requests if new admissions are disabled.

## Acceptance and verification

Exercise free with balances 0, 9, 10 and 30; switch child and device; buy credits and return to existing answers; reopen history; retry an empty or failed request. Verify old clients and pre-migration running sessions. Submit at 23:59 KST, complete after midnight, then verify the new day is available. Test competing devices, duplicate POSTs after lost responses, duplicate workers, queue failure after commit, stale quote, and recovery followed by late success. Assert session, ledger, hold and allowance together against PostgreSQL and run focused app/server tests and type checks. Inspect Korean text at mobile width, enlarged text, all price states and screen-reader announcement on stale price. Implementation and release require separate approval.

## Model usage

| Workflow stage | Agent | Plugin / skill used | Model used | Reasoning level | Evidence |
|---|---|---|---|---|---|
| Plan | main | Grill with Docs, Codex Council | gpt-6.2-astra | Unknown | Runtime model instruction; inspected admission, worker and price constant |
| Implement | main | None | gpt-6.2-astra | Unknown | App, API, migration and settlement changes in the planning worktree |
| Verify | verify_daily | None | Unknown | Unknown | Investigated PostgreSQL availability and prepared isolated test dependencies |
| Verify | verify_ui | Product Design audit guidance | Unknown | Unknown | Produced mobile-size reconstruction; runtime limit interrupted final report |
| Verify | main | None | gpt-6.2-astra | Unknown | Ran database, server and app checks and inspected the rendered reconstruction |
| Review the plan | ada | Codex Council | Unknown | Unknown | Atomic admission; mixed-version debit must respect holds |
| Review the plan | grace | Codex Council | Unknown | Unknown | Queue recovery and replay |
| Review the plan | hypatia | Codex Council | Unknown | Unknown | Server-owned identity and price authorization |
| Review the plan | florence | Codex Council, Product Design audit guidance | Unknown | Unknown | Inspected static welcome comparison and confirmation copy |
| Review the plan | alan | Codex Council | Unknown | Unknown | Fenced late worker after release |
| Review the plan | seymour | Codex Council | Unknown | Unknown | Indexed lookup and bounded expiry recovery |

## Review decisions

Require legacy recommendation debits to respect upgraded clients’ paid holds. Test one legacy completion competing with an upgraded request for the last 10 credits. Index recovery by expiry; inspect query plans and compare admission latency under load. Visible and spoken confirmation prices must match. Independent reviewers prioritized atomic admission and late-worker fencing. Approval is conditional on proving both with database integration tests.

![Current reconstructed welcome screen and proposed free state](previews/app-daily-free.png)

Florence inspected the same-size reconstruction and Korean CTA fit. Native rendering, paid and retry states, dynamic type and screen-reader behavior remain implementation verification items.

## Implementation and verification

The database stores the daily claim on the recommendation session. The unique account/day constraint, transactional paid holds and guarded terminal writes protect settlement. On account access, the service redispatches unstarted requests older than 30 seconds and expires running requests older than five minutes. Recovery currently runs on account activity. Before release, monitor outstanding holds and their age. Set DAILY_RECOMMENDATION_ENABLED=false to pause new quoted requests while retaining settlement.

Applied the migrations to disposable PostgreSQL and verified concurrent submissions, idempotency, release and reassignment, late completions, mixed-version credit spending, duplicate settlement and next-day claims. The server built and both TypeScript checks passed. The regular server suite passed 74 tests; the two opt-in database suites were skipped in that invocation. The recommendation database test passed separately. The app suite passed 184 tests; the same ten failing cases reproduced on the base revision. The quote hook test covered midnight refresh and failure to reload the price.

![Mobile-size reconstruction of free, paid and top-up states](previews/app-daily-free-implemented.png)

Inspected Korean button labels and reset text in the three rendered states. Native display, larger text and on-device screen-reader behavior remain unverified. Production deployment and migration are pending.
