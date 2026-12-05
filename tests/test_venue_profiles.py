import json
import tempfile
import unittest
from pathlib import Path

from babyroo_crawler.discovery_workflow import merge_events, refresh
from babyroo_crawler.venue_profiles import PROFILE_PATH, PROVENANCE, VenueProfiles
from babyroo_crawler.db_sql import generate_sql
from babyroo_crawler.normalize import parse_amenity_availability
from test_discovery_workflow import event
from test_event_recheck import build_recheck

MUSEUM = {"venue_name": "어린이박물관", "address": "서빙고로 137"}


def registry():
    return {"schema_version": 1, "profiles": [{
        "id": "museum", "aliases": [MUSEUM],
        "evidence_urls": ["https://example.org/museum"],
        "amenities": {"parking": True, "parking_details": "유료", "nursing_room": True,
                      "stroller_details": "보관소 있음"},
    }]}


def merge(old, incoming):
    return merge_events(old, incoming, {"test"}, VenueProfiles(registry()))


class VenueProfileTest(unittest.TestCase):
    def test_native_amenity_denials_remain_explicit(self):
        self.assertIs(parse_amenity_availability("현장 주차장 이용 불가", "주차"), False)
        self.assertIs(parse_amenity_availability("수유실이 없습니다.", "수유실"), False)

    def test_reviewed_seed_keeps_museum_stroller_access_unknown(self):
        profiles = VenueProfiles.load(Path(__file__).resolve().parents[1])
        museum = profiles.profiles["national-museum-korea-children"]
        self.assertEqual(len(museum["aliases"]), 2)
        self.assertNotIn("stroller_friendly", museum["amenities"])
        self.assertIn("stroller_details", museum["amenities"])

    def test_dated_events_supply_reusable_venue_facts_and_aliases(self):
        profiles = VenueProfiles.load(Path(__file__).resolve().parents[1])
        catalog_path = Path(__file__).resolve().parents[1] / "server/data/events.json"
        rows = {row["id"]: row for row in json.loads(catalog_path.read_text())["events"]}
        self.assertEqual(profiles.match(rows["discovery-ecb08e737059b0e653dab24e"]), "sejong-center")
        sejong = profiles.profiles["sejong-center"]["amenities"]
        self.assertEqual(sejong["parking_details"], "세종로 공영주차장 이용 가능")
        self.assertNotIn("stroller_friendly", sejong)
        self.assertEqual(profiles.match(rows["discovery-0a10016b02f715da5917c5ed"]),
                         "seoul-baekje-museum-kids-cafe")
        self.assertEqual(profiles.match(rows["discovery-5b58d241759c1c355477f9a5"]),
                         "hanseong-baekje-museum-main")
        craft = profiles.profiles["seoul-museum-of-craft-art-children"]["amenities"]
        self.assertIs(craft["parking"], False)
        self.assertIn("장애인", craft["parking_details"])

    def test_requires_both_parts_of_an_exact_alias(self):
        profiles = VenueProfiles(registry())
        self.assertEqual(profiles.match({"venue_name": " 어린이박물관 ", "address": "서빙고로   137"}), "museum")
        self.assertIsNone(profiles.match({**MUSEUM, "venue_name": "별도 지점"}))
        self.assertIsNone(profiles.match({"address": MUSEUM["address"]}))
        self.assertIsNone(profiles.match({"venue_name": MUSEUM["venue_name"]}))
        self.assertIsNone(profiles.match({"id": "permanent", "address": MUSEUM["address"]}))
        payload = registry()
        payload["profiles"][0]["aliases"].append(MUSEUM)
        with self.assertRaisesRegex(ValueError, "duplicate venue alias"):
            VenueProfiles(payload)

    def test_uses_confirmed_amenities_and_keeps_event_specific_values(self):
        row = event(**MUSEUM, stroller_friendly=False, parking=False, visit_notes=["공연 안내"])
        (current,), added, _, _ = merge([], [row])
        self.assertEqual(added, [current])
        self.assertIs(current["parking"], False)
        self.assertIs(current["stroller_friendly"], False)
        self.assertNotIn("stroller_details", current)
        self.assertNotIn("parking_details", current)
        self.assertIs(current["nursing_room"], True)
        self.assertEqual(current["visit_notes"], row["visit_notes"])
        self.assertEqual(merge([current], [row]), ([current], [], [], []))

    def test_move_removes_inherited_facts_but_preserves_fresh_ones(self):
        original = event(**MUSEUM, nursing_room=False)
        (current,), _, _, _ = merge([], [original])
        self.assertEqual(current["stroller_details"], "보관소 있음")
        self.assertNotIn("stroller_friendly", current)
        (moved,), _, changes, _ = merge([current], [{
            **original, "address": "다른 주소", "parking": False,
        }])
        self.assertIs(moved["parking"], False)
        self.assertIs(moved["nursing_room"], False)
        self.assertNotIn("parking_details", moved)
        self.assertNotIn("stroller_details", moved)
        self.assertNotIn(PROVENANCE, moved)
        sql = generate_sql([current], [], changes, [])
        self.assertIn('"address" IS NOT DISTINCT FROM \'다른 주소\'', sql)
        self.assertIn('"parking_details" = NULL', sql)

    def test_move_between_reviewed_venues_uses_the_new_profile(self):
        payload = registry()
        other = {"venue_name": "공연장", "address": "다른 주소"}
        payload["profiles"].append({
            "id": "theater", "aliases": [other], "evidence_urls": [],
            "amenities": {"parking": False},
        })
        profiles = VenueProfiles(payload)
        original = event(**MUSEUM)
        initial, _, _, _ = merge_events([], [original], {"test"}, profiles)
        (moved,), _, _, _ = merge_events(initial, [{**original, **other}], {"test"}, profiles)
        self.assertIs(moved["parking"], False)
        self.assertNotIn("parking_details", moved)
        self.assertEqual(moved[PROVENANCE]["parking"]["profile_id"], "theater")

    def test_fresh_event_detail_takes_precedence_over_inherited_flag(self):
        original = event(**MUSEUM)
        (current,), _, _, _ = merge([], [original])
        (updated,), _, changes, _ = merge([current], [{
            **original, "parking_details": "공연 당일 주차장 폐쇄",
        }])
        self.assertNotIn("parking", updated)
        self.assertEqual(updated["parking_details"], "공연 당일 주차장 폐쇄")
        self.assertNotIn("parking_details", updated[PROVENANCE])
        self.assertIn('"parking" = NULL', generate_sql([current], [], changes, []))

    def test_refresh_reads_file_and_emits_guarded_sql(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            path = root / PROFILE_PATH
            path.parent.mkdir(parents=True)
            path.write_text(json.dumps(registry()))
            catalog = root / "server/data/events.json"
            catalog.parent.mkdir(parents=True)
            row = event(**MUSEUM)
            catalog.write_text(json.dumps({"count": 1, "events": [row]}))

            def run():
                return refresh(root, today="2026-12-04", native_collector=lambda _: ([row], {"test"}))

            self.assertEqual(run()["updated"], 1)
            current = json.loads(catalog.read_text())["events"][0]
            self.assertEqual(current[PROVENANCE]["parking"]["value"], True)
            sql, = path.parent.glob("reports/*.sql")
            sql_text = sql.read_text()
            self.assertIn("LOCK TABLE public.events", sql_text)
            self.assertIn('"parking_details" IS NOT DISTINCT FROM NULL', sql_text)
            self.assertFalse(run()["changed"])

            row["venue_name"] = "같은 주소의 다른 시설"
            self.assertEqual(run()["updated"], 1)
            report = json.loads((path.parent / "review.json").read_text())
            self.assertEqual(report["venue_profile_issues"][0]["reason"], "venue_profile_match_unconfirmed")
            self.assertFalse(run()["changed"])

    def test_recheck_profile_cannot_clear_flag_and_official_override_drops_detail(self):
        old = event(**MUSEUM, needs_recheck=True)
        manifest = {"baseline": "base", "results": [{
            "id": old["id"], "source_url": old["source_url"], "status": "matched",
            "page_text": "Original. 주차 불가.", "identity_quote": "Original",
            "fields": {}, "completion": {},
        }]}
        profiles = VenueProfiles(registry())
        catalog, changes, outcomes = build_recheck(
            {"events": [old]}, "base", manifest, profiles=profiles)
        row = catalog["events"][0]
        self.assertTrue(row["needs_recheck"])
        self.assertIs(row["parking"], True)
        self.assertEqual(outcomes[0]["venue_profile"]["profile_id"], "museum")
        self.assertIn("Unexpected venue profile baseline", generate_sql([old], [], changes, []))
        manifest["results"][0]["fields"]["parking"] = {"quote": "주차 불가", "value": False}
        corrected, changes, _ = build_recheck(catalog, "base", manifest, profiles=profiles)
        row = corrected["events"][0]
        self.assertIs(row["parking"], False)
        self.assertNotIn("parking_details", row)
        self.assertNotIn("parking", row[PROVENANCE])
        self.assertIn('"parking_details" = NULL', generate_sql(catalog["events"], [], changes, []))
