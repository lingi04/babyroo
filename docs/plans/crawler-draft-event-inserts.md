# Generate draft event inserts

## Change and acceptance criterion

The main agent will change the publication status literal in the new-event INSERT from `'published'` to `'draft'` in `crawler/babyroo_crawler/db_sql.py`. The generated INSERT for a new event must explicitly set `publication_status` to `'draft'`.

## Verification

Update the existing test name and expected INSERT literal in `tests/test_db_sql.py`. The verification agent will run that test module and inspect the generated INSERT.

## Model usage

| Workflow stage | Agent | Plugin / skill used | Model used | Reasoning level | Evidence |
| --- | --- | --- | --- | --- | --- |
| Plan | Main agent | grill-with-docs | GPT-6 | Unknown | Runtime identifies Codex as based on GPT-6. Checked the agreed behavior against the generator, Prisma schema, refresh report and regression test. |
| Review the plan | /root/plan_review | None | gpt-6.1-sol | medium | Explicit agent dispatch settings. Reviewer identified the INSERT literal and its existing regression test. The user subsequently narrowed the plan to this change. |
| Implement | Main agent | None | GPT-6 | Unknown | Runtime identifies Codex as based on GPT-6. Confirmed the updated test failed on the old literal, then changed the INSERT value. |
| Verify | /root/verification | None | gpt-6.1-terra | medium | Explicit agent dispatch settings. All four SQL generator tests passed with python3. The sample INSERT set publication_status to draft. The SQL header still describes the previous behavior. |
