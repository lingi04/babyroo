import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from event_recheck import build_recheck, generate_sql, selected


class EventRecheckTest(unittest.TestCase):
    def setUp(self):
        self.event = {"id": "one", "source": "native", "title": "Workshop",
                      "source_url": "https://example.org/workshop",
                      "starts_at": "2026-12-06", "ends_at": "2026-12-06",
                      "needs_recheck": True}
        self.catalog = {"events": [self.event, {**self.event, "id": "two", "needs_recheck": False},
                                   {k: v for k, v in {**self.event, "id": "three"}.items()
                                    if k != "needs_recheck"}]}
        self.result = {"id": "one", "source_url": self.event["source_url"], "status": "matched",
                       "page_text": "Workshop. Admission costs 5000 won. Drop in anytime.",
                       "identity_quote": "Workshop", "fields": {}, "completion": {}}
        self.manifest = {"baseline": "baseline", "results": [
            self.result, {"id": "three", "source_url": self.event["source_url"], "status": "unavailable"},
        ]}

    def build(self):
        return build_recheck(self.catalog, "baseline", self.manifest)

    def test_select_true_and_missing_flags(self):
        self.assertEqual(selected(self.catalog["events"]), [self.event, self.catalog["events"][2]])

    def test_partial_correction_preserves_flag_and_other_rows(self):
        self.result["fields"]["price_type"] = {"value": "paid", "quote": "5000 won"}
        self.result["fields"]["summary"] = {"value": "Unsupported", "quote": "Absent quote"}
        updated, changed, outcomes = self.build()
        self.assertEqual(outcomes[0]["rejected"], ["summary"])
        self.assertIs(updated["events"][0]["needs_recheck"], True)
        self.assertEqual(updated["events"][1:], self.catalog["events"][1:])
        self.assertEqual(set(changed[0]["fields"]), {"price_type"})

    def test_invalid_dates_do_not_discard_supported_price(self):
        for value in ("December 6", "2026-12-07"):
            with self.subTest(value=value):
                self.result["fields"] = {
                    "price_type": {"value": "paid", "quote": "5000 won"},
                    "starts_at": {"value": value, "quote": "Workshop"},
                }
                updated, changed, outcomes = self.build()
                self.assertIs(updated["events"][0]["needs_recheck"], True)
                self.assertEqual(set(changed[0]["fields"]), {"price_type"})
                self.assertEqual(outcomes[0]["rejected"], ["starts_at"])

    def test_complete_flag_only_generates_sql(self):
        self.result["completion"] = {
            "age": "Children and adults welcome", "price": "Admission costs 5000 won",
            "booking": "Drop in anytime", "venue": "Studio A, 15 Main Street",
            "schedule": "10 AM to noon on December 6", "description": "Build a paper lantern",
        }
        self.result["page_text"] = "Workshop. " + ". ".join(self.result["completion"].values())
        updated, changed, _ = self.build()
        self.assertIs(updated["events"][0]["needs_recheck"], False)
        self.assertEqual(set(changed[0]["fields"]), {"needs_recheck"})
        self.assertIn('"needs_recheck" = FALSE', generate_sql(self.catalog["events"], [], changed, []))

    def test_unavailable_or_ambiguous_keeps_record(self):
        for status in ("unavailable", "ambiguous"):
            with self.subTest(status=status):
                self.result["status"] = status
                updated, changed, _ = self.build()
                self.assertEqual(updated, self.catalog)
                self.assertEqual(changed, [])

    def test_supporting_page_fills_blank_and_is_added_to_sql(self):
        url = "https://example.org/booking"
        self.result["supporting_pages"] = {
            url: {"page_text": "Workshop. Admission costs 5000 won.",
                  "identity_quote": "Workshop"},
        }
        self.result["fields"] = {
            "price_type": {"value": "paid", "quote": "5000 won", "url": url},
            "summary": {"value": "Unsupported", "quote": "Drop in anytime", "url": url},
        }
        updated, changed, outcomes = self.build()
        self.assertEqual(updated["events"][0]["evidence_urls"], [url])
        self.assertEqual(updated["events"][0]["price_type"], "paid")
        self.assertEqual(outcomes[0]["rejected"], ["summary"])
        sql = generate_sql(self.catalog["events"], [], changed, [])
        self.assertIn('"evidence_urls" || ARRAY[\'https://example.org/booking\']', sql)

    def test_submit_requires_search_for_incomplete_primary_evidence(self):
        with self.assertRaisesRegex(ValueError, "required web search record"):
            build_recheck(self.catalog, "baseline", self.manifest, require_search=True)
        self.result["search"] = {"queries": ["Workshop December 6"], "reviewed_urls": [],
                                 "outcome": "failed"}
        with self.assertRaisesRegex(ValueError, "was not completed"):
            build_recheck(self.catalog, "baseline", self.manifest, require_search=True)

    def test_completed_search_without_evidence_defers_only_that_event(self):
        no_evidence = {"queries": ["Workshop December 6"], "reviewed_urls": [],
                       "outcome": "no_verified_evidence"}
        self.manifest["results"][1]["search"] = no_evidence
        self.result["search"] = no_evidence
        self.result["fields"]["price_type"] = {"value": "paid", "quote": "5000 won"}
        updated, changed, outcomes = build_recheck(
            self.catalog, "baseline", self.manifest, require_search=True
        )
        self.assertEqual(updated, self.catalog)
        self.assertEqual(changed, [])
        self.assertEqual(outcomes[0]["status"], "deferred")

        url = "https://example.org/booking"
        self.result["supporting_pages"] = {
            url: {"page_text": "Workshop. Admission costs 5000 won.", "identity_quote": "Workshop"}
        }
        self.result["fields"]["price_type"]["url"] = url
        self.result["search"] = {**no_evidence, "reviewed_urls": [url], "outcome": "verified_evidence"}
        updated, changed, _ = build_recheck(self.catalog, "baseline", self.manifest, require_search=True)
        self.assertEqual([change["id"] for change in changed], ["one"])
        self.assertEqual(updated["events"][2], self.catalog["events"][2])

    def test_bare_age_requires_search_even_when_completion_quote_omits_it(self):
        self.catalog["events"] = [self.event]
        self.manifest["results"] = [self.result]
        self.result["completion"] = {
            "age": "어린이 수업", "price": "5000 won", "booking": "Drop in",
            "venue": "Studio A", "schedule": "10 AM", "description": "Build a lantern",
        }
        self.result["page_text"] = "Workshop. 8세. " + ". ".join(self.result["completion"].values())
        self.result["fields"] = {
            field: {"value": value, "quote": "8세"}
            for field, value in {"age_year_min": 8, "age_year_max": 8, "age_year_basis": "unspecified"}.items()
        }
        with self.assertRaisesRegex(ValueError, "required web search record"):
            build_recheck(self.catalog, "baseline", self.manifest, require_search=True)
        self.result["completion"]["age"] = "8세"
        self.result["search"] = {"queries": ["workshop age 기준"], "reviewed_urls": [],
                                 "outcome": "no_verified_evidence"}
        updated, changed, _ = build_recheck(self.catalog, "baseline", self.manifest, require_search=True)
        self.assertFalse(updated["events"][0]["needs_recheck"])
        self.assertIn('"age_year_basis" = \'unspecified\'', generate_sql(self.catalog["events"], [], changed, []))

    def test_file_backed_capture_validates_quotes_and_rejects_escape(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory) / "evidence"
            root.mkdir()
            (root / "primary.txt").write_text(self.result.pop("page_text"), encoding="utf-8")
            self.result["page_file"] = "primary.txt"
            self.result["fields"]["price_type"] = {"value": "paid", "quote": "5000 won"}
            updated, _, _ = build_recheck(self.catalog, "baseline", self.manifest, evidence_root=root)
            self.assertEqual(updated["events"][0]["price_type"], "paid")
            (root.parent / "outside.txt").write_text("Workshop", encoding="utf-8")
            self.result["page_file"] = "../outside.txt"
            with self.assertRaisesRegex(ValueError, "inside the manifest evidence directory"):
                build_recheck(self.catalog, "baseline", self.manifest, evidence_root=root)

    def test_verified_grade_can_replace_inferred_months(self):
        self.event.update(age_min_months=84, age_max_months=144)
        quote = "초등학생 자녀 동반 가족"
        self.result["page_text"] += " " + quote
        self.result["fields"] = {
            field: {"value": value, "quote": quote}
            for field, value in {"age_min_months": None, "age_max_months": None,
                                 "elem_grade_min": 1, "elem_grade_max": 6}.items()
        }
        updated, changed, _ = self.build()
        self.assertIsNone(updated["events"][0]["age_min_months"])
        self.assertIsNone(updated["events"][0]["age_max_months"])
        self.assertEqual(updated["events"][0]["elem_grade_min"], 1)
        self.assertEqual(updated["events"][0]["elem_grade_max"], 6)
        sql = generate_sql(self.catalog["events"], [], changed, [])
        self.assertIn('"age_min_months" = NULL', sql)
        self.assertIn('"elem_grade_max" = 6', sql)

    def test_rejects_stale_baseline_and_unmatched_evidence(self):
        with self.assertRaisesRegex(ValueError, "main commit"):
            build_recheck(self.catalog, "other", self.manifest)
        self.result["identity_quote"] = "Different workshop"
        with self.assertRaisesRegex(ValueError, "captured page"):
            self.build()
