import importlib.util
from pathlib import Path
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / 'scripts' / 'reviewed_event_patch.py'


class ReviewedEventPatchTest(unittest.TestCase):
    def load_module(self):
        self.assertTrue(SCRIPT.exists(), 'reviewed patch generator must exist')
        spec = importlib.util.spec_from_file_location('reviewed_event_patch', SCRIPT)
        assert spec is not None and spec.loader is not None
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return module

    def fixture(self):
        old = {'id': 'existing', 'source': 'official', 'source_event_id': 'one',
               'csv_sequence': 1, 'summary': None, 'title': 'Existing'}
        manifest = {'baseline_commit': 'a' * 40, 'updates': [{
            'id': old['id'], 'identity': {key: old[key] for key in
                ('source', 'source_event_id', 'csv_sequence')},
            'fields': {'summary': {'before': None, 'after': "Child's activity"}},
            'evidence': [{'url': 'https://example.org/event', 'quote': 'Activity'}],
        }], 'inserts': []}
        return old, manifest

    def test_do_delimiter_avoids_collisions_in_reviewed_values(self):
        import re
        module = self.load_module()
        old, manifest = self.fixture()
        collision = "$reviewed_patch$ $reviewed_patch_$ child's value"
        old['summary'] = collision
        manifest['updates'][0]['fields']['summary'] = {'before': collision, 'after': collision + ' amended'}
        manifest['updates'][0]['fields']['visit_notes'] = {'before': [], 'after': [collision]}
        manifest['updates'][0]['fields']['visit_policy'] = {'before': None, 'after': {'note': collision}}
        manifest['inserts'] = [{'id': 'new', 'source': 'official', 'source_event_id': 'two',
                                'csv_sequence': 2, 'title': collision}]
        rows, sql = module.build_patch([old], manifest)
        match = re.search(r'DO (\$[a-z_]+\$)\n', sql)
        self.assertIsNotNone(match)
        assert match is not None
        delimiter = match.group(1)
        self.assertEqual(delimiter, '$reviewed_patch__$')
        self.assertEqual(sql.count(delimiter), 2)
        self.assertIn("child''s value", sql)
        self.assertEqual(rows[0]['visit_notes'], [collision])
        self.assertEqual(rows[1]['title'], collision)

    def test_saved_sql_regenerates_byte_for_byte(self):
        import json
        import subprocess
        module = self.load_module()
        root = SCRIPT.parent.parent
        report = root / 'data/discovery/reports/reviewed-follow-up-20261129'
        manifest = json.loads(report.with_suffix('.json').read_text())
        baseline = json.loads(subprocess.check_output(
            ['git', 'show', manifest['baseline_commit'] + ':server/data/events.json'], cwd=root))
        _, sql = module.build_patch(baseline['events'], manifest)
        self.assertEqual(sql.encode('utf-8'), report.with_suffix('.sql').read_bytes())

    def test_rejects_invalid_baseline_commit_metadata(self):
        module = self.load_module()
        old, manifest = self.fixture()
        for value in (None, 42, '', 'a' * 39, 'a' * 41, 'g' * 40,
                      'a' * 40 + '\n', 'a' * 40 + '\nCOMMIT; --',
                      'a' * 39 + '\n', 'a' * 40 + '/* comment */'):
            with self.subTest(value=value):
                manifest['baseline_commit'] = value
                with self.assertRaisesRegex(ValueError, 'baseline_commit'):
                    module.build_patch([old], manifest)
        del manifest['baseline_commit']
        with self.assertRaisesRegex(ValueError, 'baseline_commit'):
            module.build_patch([old], manifest)

    def test_saved_correction_preserves_operator_summaries_and_existing_check_dates(self):
        root = SCRIPT.parents[1]
        import json
        manifest = json.loads((root / 'data/discovery/reports/reviewed-follow-up-20261129.json').read_text())
        updates = {patch['id']: patch for patch in manifest['updates']}
        for patch in updates.values():
            self.assertNotIn('last_checked_at', patch['fields'])
        for eid in ('discovery-0a10016b02f715da5917c5ed', 'discovery-ecb08e737059b0e653dab24e'):
            self.assertNotIn('summary', updates[eid]['fields'])
            self.assertTrue(updates[eid]['catalog_only_preserved']['summary'])

    def test_operator_summary_is_catalog_only_and_never_an_sql_assignment_or_guard(self):
        module = self.load_module()
        old, manifest = self.fixture()
        patch = manifest['updates'][0]
        patch['fields'] = {'price_text': {'before': None, 'after': '무료'}}
        patch['catalog_only_preserved'] = {'summary': 'Operator supplied existing summary'}
        rows, sql = module.build_patch([old], manifest)
        self.assertEqual(rows[0]['summary'], 'Operator supplied existing summary')
        self.assertNotIn('"summary"', sql)
        patch['fields']['summary'] = {'before': None, 'after': 'Do not overwrite'}
        with self.assertRaises(ValueError): module.build_patch([old], manifest)

    def test_existing_draft_and_reviewed_visit_conditions_survive_native_refresh(self):
        from babyroo_crawler.discovery_workflow import merge_events
        old = {'id': 'existing', 'csv_sequence': 1, 'title': 'Existing', 'source': 'official',
               'source_event_id': 'one', 'source_url': 'https://example.org/event',
               'starts_at': '2026-01-01', 'ends_at': '2026-12-31', 'publication_status': 'draft',
               'visit_notes': ['확인 필요'], 'visit_policy': {'version': 1, 'booking': 'required'}}
        incoming = {**old, 'title': 'Changed', 'publication_status': 'published'}
        rows, _, _, _ = merge_events([old], [incoming], {'official'})
        self.assertEqual(rows[0]['publication_status'], 'draft')
        self.assertEqual(rows[0]['visit_notes'], old['visit_notes'])
        self.assertEqual(rows[0]['visit_policy'], old['visit_policy'])

    def test_notes_policy_and_new_draft_insert_are_guarded(self):
        module = self.load_module()
        old, manifest = self.fixture()
        manifest['updates'][0]['fields']['visit_policy'] = {'before': None, 'after': {'version': 1, 'booking': 'required'}}
        manifest['updates'][0]['fields']['visit_notes'] = {'before': [], 'after': ['인원별 예약']}
        new = {'id': 'new', 'source': 'official', 'source_event_id': 'two', 'csv_sequence': 2,
               'title': 'New show', 'visit_notes': ['예약 확인'], 'visit_policy': {'version': 1}}
        manifest['inserts'] = [new]
        rows, sql = module.build_patch([old], manifest)
        self.assertEqual(len(rows), 2)
        self.assertIn('::jsonb', sql)
        self.assertIn("'draft'", sql)
        self.assertIn('Insert identity or sequence collision', sql)
        self.assertIn('ON CONFLICT (id) DO NOTHING', sql)
        self.assertEqual(rows[1]['publication_status'], 'draft')

    def test_rejects_unsupported_columns_duplicates_and_stale_baseline(self):
        module = self.load_module()
        import copy
        old, manifest = self.fixture()
        bad = copy.deepcopy(manifest)
        bad['updates'][0]['fields']['publication_status'] = {'before': 'draft', 'after': 'published'}
        with self.assertRaises(ValueError): module.build_patch([old], bad)
        bad = copy.deepcopy(manifest)
        bad['updates'].append(bad['updates'][0])
        with self.assertRaises(ValueError): module.build_patch([old], bad)
        bad = copy.deepcopy(manifest)
        bad['updates'][0]['fields']['summary']['before'] = 'different'
        with self.assertRaises(ValueError): module.build_patch([old], bad)
        with self.assertRaises(ValueError): module.build_patch([], manifest)
        bad = copy.deepcopy(manifest)
        bad['updates'][0]['identity']['source_event_id'] = 'wrong'
        with self.assertRaises(ValueError): module.build_patch([old], bad)

    def test_update_has_fail_closed_identity_old_value_and_replay_guards(self):
        module = self.load_module()
        old, manifest = self.fixture()
        rows, sql = module.build_patch([old], manifest)
        self.assertEqual(rows[0]['summary'], "Child's activity")
        self.assertEqual(old['summary'], None)
        self.assertIn('IS NOT DISTINCT FROM NULL', sql)
        self.assertIn('RAISE EXCEPTION', sql)
        self.assertIn('LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE', sql)
        self.assertIn("Child''s activity", sql)
        self.assertEqual(sql.count('BEGIN;'), 1)
        self.assertEqual(sql.count('COMMIT;'), 1)
        self.assertNotIn('publication_status =', sql)
        self.assertNotIn('DELETE FROM', sql)


if __name__ == '__main__':
    unittest.main()
