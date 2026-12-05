/* Disposable PostgreSQL verification. Run from the repository root.
 * PGLITE_MODULE_PATH may point to a separately installed @electric-sql/pglite.
 */
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { PGlite } = require(process.env.PGLITE_MODULE_PATH || '../server/node_modules/@electric-sql/pglite');

const read = file => readFileSync(file, 'utf8');
const migration = name => read(`server/prisma/migrations/${name}/migration.sql`);
const backfill = read('data/discovery/reports/reviewed-event-visitor-guide-backfill.sql');
const baselineCommit = backfill.match(/working snapshot at ([a-f0-9]{40})\./)[1];
const baseline = execFileSync('git', ['show', `${baselineCommit}:server/data/events.json`]);
assert.ok(backfill.includes(createHash('sha256').update(baseline).digest('hex')));
const expected = JSON.parse(read('server/data/events.json'));
const columns = ['operating_hours_text', 'stroller_details', 'nursing_room_details', 'parking_details'];
const museum = 'seoul-family-venues-0563099e15b4';

async function verify() {
  const db = new PGlite();
  try {
    await db.exec(migration('20260816000000_init_events'));
    await db.exec(migration('20260827000000_init_admin_events'));
    await db.exec(migration('20260827001000_relax_event_draft_fields'));
    await db.exec(migration('20261129160000_event_visit_conditions'));
    await db.query(`INSERT INTO events
        (id, csv_sequence, title, source, source_event_id, source_url, age_min_months,
         guardian_required, stroller_friendly, nursing_room, parking, visit_notes, visit_policy, updated_at)
      SELECT id, csv_sequence, title, source, source_event_id, source_url, age_min_months,
        guardian_required, stroller_friendly, nursing_room, parking, coalesce(visit_notes, '{}'),
        visit_policy, '2026-12-04'
      FROM jsonb_populate_recordset(NULL::events, $1::jsonb)`,
      [JSON.stringify(JSON.parse(baseline).events)]);
    await db.exec(migration('20261204000000_event_visitor_guide'));
    const snapshot = async () => (await db.query('SELECT * FROM events ORDER BY id')).rows;
    const before = await snapshot();
    assert.ok(before.every(row => columns.every(column => row[column] === null)));

    await db.query("UPDATE events SET operating_hours_text = '09:30~17:20 · 하루 5회 · 회차당 80분' WHERE id = $1", [museum]);
    const mixed = await snapshot();
    await assert.rejects(db.exec(backfill), new RegExp(museum));
    await db.exec('ROLLBACK');
    assert.deepEqual(await snapshot(), mixed);

    await db.query("UPDATE events SET operating_hours_text = NULL, visit_notes = visit_notes || ARRAY['new edit'] WHERE id = $1", [museum]);
    const edited = await snapshot();
    await assert.rejects(db.exec(backfill), new RegExp(museum));
    await db.exec('ROLLBACK');
    assert.deepEqual(await snapshot(), edited);

    await db.query('UPDATE events SET visit_notes = $1 WHERE id = $2', [
      before.find(row => row.id === museum).visit_notes, museum,
    ]);
    await db.exec("UPDATE events SET visit_notes = ARRAY(SELECT note FROM unnest(visit_notes) WITH ORDINALITY AS notes(note, position) ORDER BY position DESC) WHERE id = 'seoul-family-venues-692deed7e533'");
    const reordered = await snapshot();
    await db.query("UPDATE events SET visit_notes = visit_notes || ARRAY[visit_notes[1]] WHERE id = $1", [museum]);
    const duplicated = await snapshot();
    await assert.rejects(db.exec(backfill), new RegExp(museum));
    await db.exec('ROLLBACK');
    assert.deepEqual(await snapshot(), duplicated);
    await db.query('UPDATE events SET visit_notes = $1 WHERE id = $2', [
      reordered.find(row => row.id === museum).visit_notes, museum,
    ]);
    await db.exec(backfill);
    const applied = await snapshot();
    const catalog = new Map(expected.events.map(row => [row.id, row]));
    let changed = 0;
    for (const [index, row] of applied.entries()) {
      const previous = before[index];
      for (const column of [...columns, 'visit_notes']) {
        assert.deepEqual(row[column], catalog.get(row.id)[column] ?? (column === 'visit_notes' ? [] : null),
          `${row.id} ${column}`);
      }
      for (const column of Object.keys(previous)) {
        if (column === 'updated_at' || column === 'visit_notes' || columns.includes(column)) continue;
        assert.deepEqual(row[column], previous[column], `${row.id} ${column}`);
      }
      if (row.updated_at.getTime() !== previous.updated_at.getTime()) changed++;
    }
    assert.equal(changed, 16);
    await db.exec(backfill);
    assert.deepEqual(await snapshot(), applied);
    console.log(`Verified reordered notes, 16 backfilled rows, exact replay, and three atomic conflict cases.`);
  } finally {
    await db.close();
  }
}

verify().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
