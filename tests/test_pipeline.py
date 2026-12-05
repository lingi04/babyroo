import tempfile
import unittest
from pathlib import Path

from babyroo_crawler.io import read_json, write_json
from babyroo_crawler.pipeline import normalize_all, publish


class PublishTest(unittest.TestCase):
    def test_normalize_refuses_to_overwrite_a_record_with_only_guide_details(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            reviewed = {"events": [make_event(stroller_details="유아차 보관소")]}
            write_json(root / "normalized" / "events.json", reviewed)
            with self.assertRaisesRegex(ValueError, "reviewed.*discovery"):
                normalize_all(root / "raw", root / "normalized")
            self.assertEqual(read_json(root / "normalized" / "events.json"), reviewed)

    def test_normalize_refuses_to_overwrite_reviewed_catalog(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            reviewed = {"events": [make_event(visit_notes=["운영자 확인"], visit_policy={"version": 1})]}
            write_json(root / "normalized" / "events.json", reviewed)
            with self.assertRaisesRegex(ValueError, "reviewed.*discovery"):
                normalize_all(root / "raw", root / "normalized")
            self.assertEqual(read_json(root / "normalized" / "events.json"), reviewed)

    def test_publish_refuses_to_replace_reviewed_catalog_from_stale_normalized_data(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            reviewed = {"events": [make_event(visit_notes=["예약 확인"], visit_policy={"version": 1})]}
            write_json(root / "server" / "events.json", reviewed)
            write_json(root / "normalized" / "events.json", {"events": [make_event()]})
            with self.assertRaisesRegex(ValueError, "reviewed.*discovery"):
                publish(root / "normalized", root / "server", today="2026-06-05")
            self.assertEqual(read_json(root / "server" / "events.json"), reviewed)

    def test_normalize_rejects_curated_raw_conditions_instead_of_dropping_them(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write_json(root / "raw" / "sample.json", {"events": [{"visit_policy": {"version": 1}}]})
            with self.assertRaisesRegex(ValueError, "reviewed.*discovery"):
                normalize_all(root / "raw", root / "normalized")
            self.assertFalse((root / "normalized" / "events.json").exists())

    def test_normalize_reports_unsupported_age_text_formats(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            raw_dir = root / "raw"
            normalized_dir = root / "normalized"

            write_json(
                raw_dir / "sample.json",
                {
                    "events": [
                        {
                            "source": "test",
                            "source_event_id": "known-age",
                            "title": "Known age",
                            "url": "https://example.com/known",
                            "captured_at": "2026-07-22",
                            "payload": {
                                "title": "Known age",
                                "age_text": "초등학교 1학년",
                                "starts_at": "2026-08-01",
                                "region": "서울",
                            },
                        },
                        {
                            "source": "test",
                            "source_event_id": "unknown-age",
                            "title": "Unknown age",
                            "url": "https://example.com/unknown",
                            "captured_at": "2026-07-22",
                            "payload": {
                                "title": "Unknown age",
                                "age_text": "초·중·고등 특수학급 등 교육복지 대상",
                                "summary": "6세 이상 같은 문장이 있어도 age_text가 우선입니다.",
                                "starts_at": "2026-08-01",
                                "region": "서울",
                            },
                        },
                    ]
                },
            )

            events = normalize_all(raw_dir=raw_dir, normalized_dir=normalized_dir)

            unknown = next(event for event in events if event["source_event_id"] == "unknown-age")
            self.assertIsNone(unknown["age_min_months"])
            self.assertIsNone(unknown["age_max_months"])

            report = read_json(normalized_dir / "normalize_report.json")
            self.assertEqual(report["age_warning_count"], 1)
            self.assertEqual(
                report["age_warnings"][0],
                {
                    "source": "test",
                    "source_event_id": "unknown-age",
                    "title": "Unknown age",
                    "source_url": "https://example.com/unknown",
                    "age_text": "초·중·고등 특수학급 등 교육복지 대상",
                    "reason": "unsupported_age_text_format",
                },
            )

    def test_publish_preserves_catalog_recheck_decision(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            row = make_event(id="kept")
            write_json(root / "normalized/events.json", {"events": [row]})
            write_json(root / "server/events.json", {"events": [{**row, "needs_recheck": False}]})
            result = publish(root / "normalized", root / "server", today="2026-06-05")
            self.assertIs(result["events"][0]["needs_recheck"], False)

    def test_publish_filters_events_that_should_not_be_public(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            normalized_dir = root / "normalized"
            server_data_dir = root / "server" / "data"

            valid_event = make_event(id="valid")
            ended_event = make_event(id="ended", ends_at="2026-06-04")
            missing_url_event = make_event(id="missing-url", source_url="")
            missing_location_event = make_event(id="missing-location", region=None, address=None)

            write_json(
                normalized_dir / "events.json",
                {
                    "events": [
                        valid_event,
                        ended_event,
                        missing_url_event,
                        missing_location_event,
                    ]
                },
            )

            payload = publish(
                normalized_dir=normalized_dir,
                server_data_dir=server_data_dir,
                today="2026-06-05",
            )

            self.assertEqual(payload["count"], 1)
            self.assertEqual(payload["events"], [valid_event])
            self.assertEqual(read_json(server_data_dir / "events.json"), payload)

            report = read_json(normalized_dir / "publish_report.json")
            self.assertEqual(report["input_count"], 4)
            self.assertEqual(report["published_count"], 1)
            self.assertEqual(report["excluded_count"], 3)
            self.assertEqual(
                [event["reasons"] for event in report["excluded"]],
                [["ended"], ["missing_source_url"], ["missing_location"]],
            )


def make_event(**overrides):
    event = {
        "id": "sample",
        "title": "아기와 함께하는 감각놀이 체험",
        "category": "experience",
        "starts_at": "2026-06-13",
        "ends_at": "2026-06-13",
        "region": "서울",
        "locality": "샘플구",
        "venue_name": "샘플 육아지원센터",
        "address": "서울시 샘플구 샘플로 1",
        "age_min_months": 12,
        "age_max_months": 36,
        "guardian_required": True,
        "price_type": "free",
        "price_text": "무료",
        "reservation_required": True,
        "reservation_status": "unknown",
        "indoor": True,
        "stroller_friendly": None,
        "nursing_room": None,
        "parking": None,
        "tags": ["24개월이하", "무료", "보호자동반", "실내", "예약필요"],
        "summary": "12개월 이상 영유아와 보호자가 함께 참여하는 실내 감각놀이 체험입니다.",
        "source": "manual_sample",
        "source_url": "https://example.com/events/sample-001",
        "source_event_id": "sample-001",
        "last_checked_at": "2026-06-05",
    }
    event.update(overrides)
    return event


if __name__ == "__main__":
    unittest.main()
