/* Offline PostgreSQL/WASM validation only. Never loads .env or connects to a server.
 * npm install --prefix <scratch> @electric-sql/pglite
 * PGLITE_MODULE_PATH=<scratch>/node_modules/@electric-sql/pglite node scripts/verify-reviewed-event-sql.cjs
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { PGlite } = require(process.env.PGLITE_MODULE_PATH || '@electric-sql/pglite');
const root = path.resolve(__dirname, '..');
const baseCommit = '42b0cdd03020367fdb6c27ccd656be0eb8b8658b';
const baseline = JSON.parse(execFileSync('git', ['show', baseCommit + ':server/data/events.json'], {cwd: root, encoding: 'utf8'}));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/discovery/reports/reviewed-follow-up-20261129.json'), 'utf8'));
const sql = fs.readFileSync(path.join(root, 'data/discovery/reports/reviewed-follow-up-20261129.sql'), 'utf8');
const migration = fs.readFileSync(path.join(root, 'server/prisma/migrations/20261129160000_event_visit_conditions/migration.sql'), 'utf8');
const original = 'data/discovery/reports/refresh-d1f117f14b9141c9ab4f8b75f6a9aa32.sql';
assert.equal(fs.readFileSync(path.join(root, original), 'utf8'), execFileSync('git', ['show', baseCommit + ':' + original], {cwd:root, encoding:'utf8'}));
const ageMigration = fs.readFileSync(path.join(root, 'server/prisma/migrations/20261203000000_event_age_eligibility/migration.sql'), 'utf8');
const basisMigration = fs.readFileSync(path.join(root, 'server/prisma/migrations/20261203010000_event_age_year_basis/migration.sql'), 'utf8');
const ageSql = fs.readFileSync(path.join(root, 'data/discovery/reports/reviewed-family-history-eligibility.sql'), 'utf8');
const numeric = new Set(['csv_sequence','age_min_months','age_max_months',
  'age_year_min','age_year_max','elem_grade_min','elem_grade_max']);
const boolean = new Set(['indoor','reservation_required','guardian_required','stroller_friendly','nursing_room','parking']);
const dates = new Set(['starts_at','ends_at','last_checked_at']);
const keys = [...new Set(baseline.events.flatMap(Object.keys))].filter(k => !['publication_status','image_url','admin_updated_at'].includes(k));
const typeOf = k => numeric.has(k) ? 'INTEGER' : boolean.has(k) ? 'BOOLEAN' : dates.has(k) ? 'DATE'
  : ['created_at','updated_at'].includes(k) ? 'TIMESTAMP' : k === 'tags' ? 'TEXT[]' : 'TEXT';
async function setup() {
  const db = new PGlite(); // Ephemeral in-memory PostgreSQL, no socket or production configuration.
  await db.exec('CREATE TABLE public.events (' + keys.map(k => `"${k}" ${typeOf(k)}${k === 'id' ? ' PRIMARY KEY' : ''}`).join(',') +
    ", publication_status TEXT NOT NULL DEFAULT 'draft', image_url TEXT, admin_updated_at TIMESTAMP, UNIQUE(csv_sequence), UNIQUE(source,source_event_id));");
  for (let i = 0; i < baseline.events.length; i++) {
    const original = baseline.events[i];
    const preserved = manifest.updates.find(patch => patch.id === original.id)?.catalog_only_preserved ?? {};
    const e = { ...original, ...preserved };
    const cols = [...Object.keys(e).filter(k => keys.includes(k)), 'publication_status'];
    const values = cols.map(k => k === 'publication_status' ? ['published','draft','hidden','archived'][i % 4] : e[k]);
    await db.query('INSERT INTO public.events (' + cols.map(k => `"${k}"`).join(',') + ') VALUES (' + values.map((_,i) => '$' + (i+1)).join(',') + ')', values);
  }
  await db.exec(migration);
  await db.exec(ageMigration);
  await db.exec('CREATE TABLE public.children (id TEXT PRIMARY KEY)');
  await db.exec(basisMigration);
  await db.exec("UPDATE public.events SET image_url='https://example.org/admin-image.png', admin_updated_at='2026-11-28 12:34:56';");
  return db;
}
const snapshot = async db => (await db.query('SELECT to_jsonb(e) AS row FROM public.events e ORDER BY id')).rows.map(x => x.row);

(async () => {
  const db = await setup();
  const before = await snapshot(db);
  await db.exec(sql);
  const applied = await snapshot(db);
  assert.equal(applied.length, before.length + manifest.inserts.length);
  const touched = new Map(manifest.updates.map(x=>[x.id, new Set([...Object.keys(x.fields), 'updated_at'])]));
  for (const row of before) {
    const current = applied.find(e=>e.id===row.id);
    for (const [key, value] of Object.entries(row)) {
      if (!touched.get(row.id)?.has(key)) {
        assert.deepEqual(current[key], value, row.id + ':' + key + ' must remain untouched');
      }
    }
  }
  for (const patch of manifest.updates) {
    const current = applied.find(e=>e.id===patch.id);
    for (const [key, value] of Object.entries(patch.fields)) assert.deepEqual(current[key],value.after,patch.id + ':' + key);
  }
  for (const row of manifest.inserts) {
    const current = applied.find(e=>e.id===row.id);
    assert.equal(current.publication_status,'draft');
    for (const [key,value] of Object.entries(row)) {
      if (!['created_at','updated_at'].includes(key)) assert.deepEqual(current[key],value,row.id + ':' + key);
    }
  }
  await db.exec(sql);
  assert.deepEqual(await snapshot(db),applied,'exact replay must not change timestamps or duplicate rows');
  await db.query('UPDATE public.events SET publication_status=$1 WHERE id=$2',['published',manifest.inserts[0].id]);
  await db.exec(sql);
  assert.equal((await db.query('SELECT publication_status FROM public.events WHERE id=$1',[manifest.inserts[0].id])).rows[0].publication_status,'published','replay must not demote a subsequently published row');
  await db.close();
  const checks = ['normal_apply','exact_replay','preserve_all_untouched_fields_and_rows','published_insert_replay'];
  // Reuse one ephemeral baseline for the complete edited-field conflict matrix.
  const conflicts = await setup();
  let editedFieldConflicts = 0;
  for (const patch of manifest.updates) {
    for (const key of Object.keys(patch.fields)) {
      const original = (await conflicts.query(`SELECT "${key}" AS value FROM public.events WHERE id=$1`, [patch.id])).rows[0].value;
      const conflict = key === 'visit_policy' ? {unexpected: 'admin edit'} : key === 'visit_notes' || key === 'tags' ? ['ADMIN EDIT']
        : numeric.has(key) ? -999 : boolean.has(key) ? [false, true, null].find(value =>
          value !== patch.fields[key].before && value !== patch.fields[key].after)
        : dates.has(key) ? '1900-01-01' : 'ADMIN EDIT';
      await conflicts.query(`UPDATE public.events SET "${key}"=$1 WHERE id=$2`,
        [key === 'visit_policy' ? JSON.stringify(conflict) : conflict, patch.id]);
      const prior = await snapshot(conflicts);
      await assert.rejects(() => conflicts.exec(sql), /Unexpected reviewed field/);
      await conflicts.exec('ROLLBACK;');
      assert.deepEqual(await snapshot(conflicts), prior, patch.id + ':' + key + ' must roll back entire patch');
      await conflicts.query(`UPDATE public.events SET "${key}"=$1 WHERE id=$2`,
        [key === 'visit_policy' && original !== null ? JSON.stringify(original) : original, patch.id]);
      editedFieldConflicts++;
    }
  }
  await conflicts.close();
  assert.equal(editedFieldConflicts, manifest.updates.reduce((n, p) => n + Object.keys(p.fields).length, 0));
  checks.push('every_edited_field_conflict_rollback');
  const collisionDb = await setup();
  const collision = "$reviewed_patch$ $reviewed_patch_$ child's value";
  const collisionRow = baseline.events.find(row => row.id === manifest.updates.find(patch => Object.hasOwn(patch.fields, 'summary')).id);
  const collisionManifest = {baseline_commit: baseCommit, updates: [{id: collisionRow.id,
    identity: Object.fromEntries(['source','source_event_id','csv_sequence'].map(key => [key, collisionRow[key]])),
    fields: {summary: {before: collisionRow.summary, after: collision},
      visit_notes: {before: [], after: [collision]}, visit_policy: {before: null, after: {note: collision}}}}], inserts: []};
  const collisionSql = execFileSync('python3', ['-c',
    'import json,sys; from scripts.reviewed_event_patch import build_patch; p=json.load(sys.stdin); print(build_patch(p[0],p[1])[1],end="")'],
    {cwd:root, encoding:'utf8', input:JSON.stringify([baseline.events, collisionManifest])});
  await collisionDb.exec(collisionSql);
  const collisionApplied = await snapshot(collisionDb);
  const collisionCurrent = collisionApplied.find(row => row.id === collisionRow.id);
  assert.equal(collisionCurrent.summary, collision);
  assert.deepEqual(collisionCurrent.visit_notes, [collision]);
  assert.deepEqual(collisionCurrent.visit_policy, {note: collision});
  await collisionDb.exec(collisionSql);
  assert.deepEqual(await snapshot(collisionDb), collisionApplied);
  await collisionDb.close();
  checks.push('do_delimiter_collision_values_apply_and_replay');
  for (const mode of ['admin_edit','missing_id','wrong_identity','sequence_collision','source_identity_collision','insert_id_collision']) {
    const db = await setup();
    const first = manifest.updates[0], insert = manifest.inserts[0];
    if (mode==='admin_edit') await db.query('UPDATE public.events SET price_text=$1 WHERE id=$2',['ADMIN EDIT',first.id]);
    if (mode==='missing_id') await db.query('DELETE FROM public.events WHERE id=$1',[first.id]);
    if (mode==='wrong_identity') await db.query('UPDATE public.events SET source_event_id=$1 WHERE id=$2',['unexpected',first.id]);
    if (mode==='sequence_collision') await db.query('UPDATE public.events SET csv_sequence=$1 WHERE id=$2',[insert.csv_sequence,first.id]);
    if (mode==='source_identity_collision') await db.query('UPDATE public.events SET source=$1, source_event_id=$2 WHERE id=$3',[insert.source,insert.source_event_id,first.id]);
    if (mode==='insert_id_collision') await db.query('INSERT INTO public.events(id,title) VALUES($1,$2)',[insert.id,'UNRELATED']);
    const prior = await snapshot(db);
    await assert.rejects(()=>db.exec(sql), /Missing or changed|Unexpected reviewed field|collision|Conflicting replay/);
    await db.exec('ROLLBACK;');
    assert.deepEqual(await snapshot(db), prior,mode + ' must roll back entire patch');
    await db.close();
    checks.push(mode + '_rollback');
  }
  const eligibilityDb = await setup();
  const workshopId = 'discovery-5b58d241759c1c355477f9a5';
  await eligibilityDb.query('INSERT INTO public.events (id,title,age_min_months,age_max_months) VALUES ($1,$2,84,144)',
    [workshopId, 'Family history workshop']);
  const originalWorkshop = (await snapshot(eligibilityDb)).find(row => row.id === workshopId);
  await eligibilityDb.exec(ageSql);
  const appliedEligibility = await snapshot(eligibilityDb);
  const updated = appliedEligibility.find(row => row.id === workshopId);
  assert.deepEqual(updated, { ...originalWorkshop, age_min_months: null, age_max_months: null,
    elem_grade_min: 1, elem_grade_max: 6, updated_at: updated.updated_at });
  await eligibilityDb.exec(ageSql);
  assert.deepEqual(await snapshot(eligibilityDb), appliedEligibility);
  await eligibilityDb.query('UPDATE public.events SET elem_grade_min=2 WHERE id=$1', [workshopId]);
  const priorConflict = await snapshot(eligibilityDb);
  await assert.rejects(() => eligibilityDb.exec(ageSql), /differs from the reviewed baseline/);
  await eligibilityDb.exec('ROLLBACK;');
  assert.deepEqual(await snapshot(eligibilityDb), priorConflict);
  await eligibilityDb.close();
  checks.push('family_workshop_eligibility_replay_and_conflict');
  console.log(JSON.stringify({engine:'PGlite ephemeral PostgreSQL/WASM', productionDatabaseAccessed:false,
    baselineRows:baseline.events.length, updates:manifest.updates.length, inserts:manifest.inserts.length,
    originalSqlUnchanged:true, editedFieldConflicts, passed:checks},null,2));
})().catch(error=>{ console.error(error); process.exitCode=1; });
