#!/usr/bin/env python3
"""Build a separately reviewed, fail-closed SQL correction; never connect to DB.

This intentionally does not change the ordinary crawler refresh generator.
The baseline is an explicitly named catalog snapshot, not a live DB assertion.
"""
import copy
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'crawler'))
from babyroo_crawler.db_sql import FIELDS, field_value as base_field_value, literal

IDENTITY = ('source', 'source_event_id', 'csv_sequence')
EDITABLE = (set(FIELDS) | {'visit_notes', 'visit_policy'}) - {'id', *IDENTITY}


def field_value(key, value):
    if key == 'visit_policy' and value is not None:
        return literal(json.dumps(value, ensure_ascii=False, sort_keys=True)) + '::jsonb'
    return base_field_value(key, value)


def build_patch(baseline, manifest):
    """Return amended rows and a guarded, idempotent transaction."""
    baseline_commit = manifest.get('baseline_commit')
    if not isinstance(baseline_commit, str) or re.fullmatch(r'[0-9a-fA-F]{40}', baseline_commit) is None:
        raise ValueError('baseline_commit must be exactly 40 hexadecimal characters')
    if len({row['id'] for row in baseline}) != len(baseline):
        raise ValueError('duplicate baseline IDs')
    rows = copy.deepcopy(baseline)
    by_id = {row['id']: row for row in rows}
    seen = set()
    guards, statements = [], []
    for patch in manifest.get('updates', []):
        eid = patch['id']
        if eid in seen:
            raise ValueError('duplicate patch ID: ' + eid)
        seen.add(eid)
        if eid not in by_id:
            raise ValueError('missing baseline ID: ' + eid)
        row = by_id[eid]
        expected = patch['identity']
        if set(expected) != set(IDENTITY) or any(row.get(k) != expected[k] for k in IDENTITY):
            raise ValueError('baseline identity mismatch: ' + eid)
        fields = patch['fields']
        if not fields or not set(fields) <= EDITABLE:
            raise ValueError('unsupported update columns: ' + eid)
        # Operator-reported existing DB text is mirrored only in the Git catalog.
        # It is neither assigned nor asserted by this SQL transaction.
        preserved = patch.get('catalog_only_preserved', {})
        if not set(preserved) <= EDITABLE or set(preserved) & set(fields):
            raise ValueError('conflicting catalog-only fields: ' + eid)
        row.update(copy.deepcopy(preserved))
        identity = ' AND '.join(f'"{key}" IS NOT DISTINCT FROM {literal(expected[key])}'
                                for key in IDENTITY)
        where = 'id = ' + literal(eid)
        guards.append(f'  IF NOT EXISTS (SELECT 1 FROM public.events WHERE {where} AND {identity}) THEN\n'
                      f'    RAISE EXCEPTION {literal("Missing or changed event identity: " + eid)};\n  END IF;')
        changes = []
        for key, values in sorted(fields.items()):
            if set(values) != {'before', 'after'} or row.get(key, [] if key == 'visit_notes' else None) != values['before']:
                raise ValueError('baseline field mismatch: ' + eid + ':' + key)
            before, after = field_value(key, values['before']), field_value(key, values['after'])
            guards.append(f'  IF EXISTS (SELECT 1 FROM public.events WHERE {where} AND NOT '
                          f'("{key}" IS NOT DISTINCT FROM {before} OR "{key}" IS NOT DISTINCT FROM {after})) THEN\n'
                          f'    RAISE EXCEPTION {literal("Unexpected reviewed field: " + eid + ":" + key)};\n  END IF;')
            changes.append(f'"{key}" IS DISTINCT FROM {after}')
            row[key] = values['after']
        assignments = [f'  "{key}" = {field_value(key, values["after"])}' for key, values in sorted(fields.items())]
        assignments.append('  updated_at = CURRENT_TIMESTAMP')
        statements.append('UPDATE public.events\nSET\n' + ',\n'.join(assignments) + '\nWHERE ' + where
                          + ' AND (' + ' OR '.join(changes) + ');')
    pairs = {(row.get('source'), row.get('source_event_id')) for row in rows}
    sequences = {row.get('csv_sequence') for row in rows}
    for proposed in manifest.get('inserts', []):
        row = copy.deepcopy(proposed)
        eid = row['id']
        pair = (row.get('source'), row.get('source_event_id'))
        sequence = row.get('csv_sequence')
        if eid in seen or eid in by_id or pair in pairs or sequence in sequences:
            raise ValueError('insert identity or sequence collision: ' + eid)
        if not pair[0] or not pair[1] or not isinstance(sequence, int) or isinstance(sequence, bool) or sequence < 1:
            raise ValueError('incomplete insert identity: ' + eid)
        if set(row) - (set(FIELDS) | {'visit_notes', 'visit_policy', 'created_at', 'updated_at', 'publication_status'}):
            raise ValueError('unsupported insert columns: ' + eid)
        if row.get('publication_status', 'draft') != 'draft':
            raise ValueError('new event must be draft: ' + eid)
        row['publication_status'] = 'draft'
        fields = sorted(set(row) - {'created_at', 'updated_at', 'publication_status'})
        exact = ' AND '.join(f'"{key}" IS NOT DISTINCT FROM {field_value(key, row[key])}' for key in fields)
        where = 'id = ' + literal(eid)
        guards.append(f'  IF EXISTS (SELECT 1 FROM public.events WHERE {where} AND NOT ({exact})) THEN\n'
                      f'    RAISE EXCEPTION {literal("Conflicting replay row: " + eid)};\n  END IF;')
        guards.append('  IF EXISTS (SELECT 1 FROM public.events WHERE id <> ' + literal(eid) +
                      ' AND ((source IS NOT DISTINCT FROM ' + literal(pair[0]) +
                      ' AND source_event_id IS NOT DISTINCT FROM ' + literal(pair[1]) +
                      ') OR csv_sequence IS NOT DISTINCT FROM ' + literal(sequence) + ')) THEN\n'
                      f'    RAISE EXCEPTION {literal("Insert identity or sequence collision: " + eid)};\n  END IF;')
        columns = [f'"{key}"' for key in fields] + ['publication_status', 'updated_at']
        values = [field_value(key, row[key]) for key in fields] + ["'draft'", 'CURRENT_TIMESTAMP']
        statements.append('INSERT INTO public.events (' + ', '.join(columns) + ')\nVALUES (' +
                          ', '.join(values) + ')\nON CONFLICT (id) DO NOTHING;')
        seen.add(eid)
        pairs.add(pair)
        sequences.add(sequence)
        rows.append(row)
    delimiter = '$reviewed_patch$'
    while delimiter in '\n'.join(guards):
        delimiter = delimiter[:-1] + '_$'
    sql = ('-- Prerequisite: deploy visit_notes/visit_policy migration before applying.\n'
           '-- Incremental reviewed correction AFTER PR #4 SQL; do not replay the original refresh.\n'
           '-- Baseline catalog commit: ' + manifest['baseline_commit'] + '\n'
           '-- Abort the entire transaction on a missing identity or unexpected edited value.\n'
           '-- Already-applied values are accepted; exact replay does not refresh timestamps.\n'
           'BEGIN;\n\nLOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;\n\n'
           'DO ' + delimiter + '\nBEGIN\n' + '\n'.join(guards) + '\nEND;\n' + delimiter + ';\n\n'
           + '\n\n'.join(statements) + '\n\nCOMMIT;\n')
    return rows, sql


def main():
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--catalog', required=True, type=Path)
    parser.add_argument('--manifest', required=True, type=Path)
    parser.add_argument('--sql', required=True, type=Path)
    parser.add_argument('--updated-catalog', required=True, type=Path)
    args = parser.parse_args()
    payload = json.loads(args.catalog.read_text())
    manifest = json.loads(args.manifest.read_text())
    updated, sql = build_patch(payload['events'], manifest)
    payload['events'] = updated
    payload['count'] = len(updated)
    args.sql.write_text(sql)
    args.updated_catalog.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
