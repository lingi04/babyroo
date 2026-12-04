#!/usr/bin/env python3
"""Select events that need rechecking and apply evidence-backed recheck results."""
import argparse
import json
import sys
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit

from event_refresh_pr import CATALOG, run
from crawler.babyroo_crawler.age_eligibility import AGE_FIELDS, age_value_valid, invalid_age_fields, parse_eligibility
from crawler.babyroo_crawler.dates import PERMANENT_END, PERMANENT_START
from crawler.babyroo_crawler.db_sql import generate_sql
from crawler.discovery.extraction_schema import (
    BOOLEAN_FIELDS, CATEGORIES, FACT_FIELDS, INTEGER_FIELDS, TEXT_FIELDS, VISITOR_GUIDE_FIELDS,
)

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "crawler"))
from babyroo_crawler.discovery_workflow import validate_events
from babyroo_crawler.normalize import parse_age_min_months, parse_age_max_months
from babyroo_crawler.venue_profiles import AMENITY_FIELDS, PROVENANCE, VenueProfiles, inherited
from crawler.discovery.extracted_events import supported_boolean

DATE_FIELDS = {"starts_at", "ends_at"}
COMPLETION = {"age", "price", "booking", "venue", "schedule", "description"}
ENUMS = {"category": CATEGORIES, "price_type": {"free", "paid"},
         "reservation_status": {"available", "limited", "closed"},
         "age_year_basis": {"international", "korean_counting", "calendar_year", "unspecified"}}


def dump(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def selected(rows):
    return [row for row in rows if row.get("needs_recheck", True) is True]


def check_quote(quote, page):
    if not isinstance(quote, str) or not quote.strip() or len(quote) > 1000 or quote not in page:
        raise ValueError("evidence quote must occur in the captured page and be at most 1000 characters")


def valid_url(url):
    if not isinstance(url, str) or any(char.isspace() or ord(char) < 32 for char in url):
        return False
    try:
        parsed = urlsplit(url)
        return parsed.scheme in {"http", "https"} and bool(parsed.hostname)
    except ValueError:
        return False


def check_page(page):
    if not isinstance(page, str) or len(page.encode()) > 100 * 1024:
        raise ValueError("invalid captured page")


def captured_text(capture, evidence_root):
    if "page_file" not in capture:
        page = capture["page_text"]
        check_page(page)
        return page
    if "page_text" in capture or evidence_root is None:
        raise ValueError("page_file requires an evidence directory and cannot be combined with page_text")
    reference = Path(capture["page_file"])
    root = evidence_root.resolve()
    path = (root / reference).resolve()
    if reference.is_absolute() or not path.is_relative_to(root) or not path.is_file():
        raise ValueError("page_file must be a regular file inside the manifest evidence directory")
    with path.open("rb") as stream:
        data = stream.read(100 * 1024 + 1)
    if len(data) > 100 * 1024:
        raise ValueError("invalid captured page")
    return data.decode("utf-8")


def valid_value(field, value):
    if field in ENUMS:
        return isinstance(value, str) and value in ENUMS[field]
    if field in DATE_FIELDS:
        try:
            return isinstance(value, str) and date.fromisoformat(value).isoformat() == value
        except ValueError:
            return False
    if field in TEXT_FIELDS:
        return isinstance(value, str) and bool(value.strip()) and len(value) <= 4000
    if field in INTEGER_FIELDS:
        return age_value_valid(field, value)
    if field in BOOLEAN_FIELDS:
        return type(value) is bool
    return field == "tags" and isinstance(value, list) and all(
        isinstance(tag, str) and 0 < len(tag) <= 100 for tag in value
    )


def check_search(result, required):
    search = result.get("search")
    if search is None and not required:
        return None
    if not isinstance(search, dict):
        raise ValueError(f"{result['id']}: required web search record is missing")
    queries = search.get("queries")
    urls = search.get("reviewed_urls")
    outcome = search.get("outcome")
    if (not isinstance(queries, list) or not queries
            or any(not isinstance(query, str) or not query.strip() for query in queries)
            or not isinstance(urls, list) or any(not valid_url(url) for url in urls)
            or outcome not in ("verified_evidence", "no_verified_evidence")
            or (outcome == "verified_evidence" and not urls)):
        raise ValueError(f"{result['id']}: required web search was not completed or recorded")
    return search


def build_recheck(catalog, baseline, manifest, *, require_search=False, evidence_root=None, profiles=None):
    rows = catalog["events"]
    targets = {row["id"]: row for row in selected(rows)}
    results = manifest["results"]
    ids = [result["id"] for result in results]
    if manifest["baseline"] != baseline or set(ids) != set(targets) or len(ids) != len(targets):
        raise ValueError("results must cover exactly the flagged IDs at this main commit")
    changed, outcomes, replacements = [], [], {}
    for result in results:
        event_id = result["id"]
        old = targets[event_id]
        url = old.get("source_url")
        if result["source_url"] != url:
            raise ValueError("saved URL mismatch for " + event_id)
        status = result["status"]
        if status in {"unavailable", "ambiguous", "incomplete"}:
            search = check_search(result, require_search)
            if search and search["outcome"] == "verified_evidence":
                raise ValueError(f"{event_id}: verified search evidence requires a matched result")
            outcomes.append({"id": event_id, "source_url": url, "status": status, "search": search})
            continue
        if status != "matched":
            raise ValueError("invalid matched result for " + event_id)
        pages = {}
        if "page_text" in result or "page_file" in result:
            if not valid_url(url):
                raise ValueError("invalid primary URL for " + event_id)
            page = captured_text(result, evidence_root)
            check_quote(result["identity_quote"], page)
            pages[url] = page
        for evidence_url, capture in result.get("supporting_pages", {}).items():
            if not valid_url(evidence_url) or evidence_url in pages:
                raise ValueError("invalid or duplicate supporting URL")
            page = captured_text(capture, evidence_root)
            check_quote(capture["identity_quote"], page)
            pages[evidence_url] = page
        if not pages:
            raise ValueError("matched result must include a captured page")

        completion = result["completion"]
        if not isinstance(completion, dict) or not set(completion) <= COMPLETION:
            raise ValueError("invalid completion categories")
        verified = {}
        rejected = []
        used_urls = set()
        for category, observation in completion.items():
            evidence_url = observation.get("url", url) if isinstance(observation, dict) else url
            quote = observation["quote"] if isinstance(observation, dict) else observation
            try:
                check_quote(quote, pages[evidence_url])
            except (KeyError, ValueError):
                rejected.append(category)
            else:
                verified[category] = observation
                used_urls.add(evidence_url)
        primary_categories = {category for category, observation in verified.items()
                              if not isinstance(observation, dict) or observation.get("url", url) == url}
        evidence = result["fields"]
        if not isinstance(evidence, dict) or not set(evidence) <= FACT_FIELDS:
            raise ValueError("unsupported recheck fields")
        age_evidence = verified.get("age", "")
        age_text = age_evidence["quote"] if isinstance(age_evidence, dict) else age_evidence
        year_fields = {"age_year_min", "age_year_max", "age_year_basis"}
        age_quotes = [age_text, *(evidence[key]["quote"] for key in year_fields & evidence.keys())]
        unspecified_age = old.get("age_year_basis") == "unspecified" or any(
            parse_eligibility(quote).get("age_year_basis") == "unspecified" for quote in age_quotes
        )
        search = check_search(result, require_search and (primary_categories != COMPLETION or unspecified_age))
        if (search and search["outcome"] == "no_verified_evidence"
                and (primary_categories != COMPLETION or not unspecified_age)):
            outcomes.append({"id": event_id, "source_url": url, "status": "deferred",
                             "search": search, "missing": sorted(COMPLETION - primary_categories)})
            continue
        if search and search["outcome"] == "verified_evidence" and not set(result.get("supporting_pages", {})) & set(search["reviewed_urls"]):
            raise ValueError(f"{event_id}: verified search evidence requires a captured reviewed URL")
        updates = {}
        observed_amenities = set()
        for field, observation in evidence.items():
            value = observation["value"]
            evidence_url = observation.get("url", url)
            try:
                check_quote(observation["quote"], pages[evidence_url])
            except (KeyError, ValueError):
                rejected.append(field)
                continue
            derived = parse_eligibility(observation["quote"]) if field in AGE_FIELDS else {}
            legacy_parser = {"age_min_months": parse_age_min_months,
                             "age_max_months": parse_age_max_months}.get(field)
            replaces_inferred_months = (value is None and legacy_parser and evidence_url == url
                                       and old.get(field) is not None and field not in derived
                                       and old[field] == legacy_parser(observation["quote"])
                                       and any(evidence.get(key, {}).get("value") == bound
                                               for key, bound in derived.items() if key not in
                                               {"age_min_months", "age_max_months"}))
            if not replaces_inferred_months and (not valid_value(field, value)
                                                  or (field in AGE_FIELDS and derived.get(field) != value)):
                rejected.append(field)
                continue
            if field in VISITOR_GUIDE_FIELDS and value is not None and (
                    not value.strip() or value.strip() not in observation["quote"]):
                rejected.append(field)
                continue
            if field == "stroller_friendly" and not supported_boolean(
                    field, value, observation["quote"]):
                rejected.append(field)
                continue
            previous = old.get(field)
            replaces_unspecified_basis = field == "age_year_basis" and previous == "unspecified"
            if (evidence_url != url and previous not in (None, "", [], "unknown")
                    and not replaces_unspecified_basis and not inherited(old, field)):
                rejected.append(field)
                continue
            if (field in DATE_FIELDS
                    and (old["starts_at"], old["ends_at"]) == (PERMANENT_START, PERMANENT_END)
                    and value != previous):
                rejected.append(field)
                continue
            if field in AMENITY_FIELDS:
                observed_amenities.add(field)
            if not (isinstance(previous, str) and isinstance(value, str)
                    and previous.split() == value.split()):
                updates[field] = value
        for field in sorted(invalid_age_fields({**old, **updates}) & updates.keys()):
            del updates[field]
            rejected.append(field)
        if updates.keys() & year_fields:
            merged = {**old, **updates}
            has_bounds = any(merged.get(field) is not None for field in year_fields - {"age_year_basis"})
            consistent = has_bounds == (merged.get("age_year_basis") is not None)
            if consistent:
                for field in updates.keys() & year_fields:
                    derived_year = parse_eligibility(evidence[field]["quote"])
                    if any(derived_year.get(key) != merged.get(key) for key in year_fields):
                        consistent = False
                        break
            if not consistent:
                for field in sorted(updates.keys() & year_fields):
                    del updates[field]
                    rejected.append(field)
        if not any(field in updates and updates[field] is not None
                   for field in AGE_FIELDS - {"age_min_months", "age_max_months"}):
            for field in ("age_min_months", "age_max_months"):
                if field in updates and updates[field] is None:
                    del updates[field]
                    rejected.append(field)
        if updates.get("starts_at", old["starts_at"]) > updates.get("ends_at", old["ends_at"]):
            for field in sorted(DATE_FIELDS & updates.keys()):
                del updates[field]
                rejected.append(field)
        used_urls.update(observation.get("url", url) for field, observation in evidence.items()
                         if field in updates)
        if search and search["outcome"] == "verified_evidence" and not used_urls.intersection(search["reviewed_urls"], result.get("supporting_pages", {})):
            outcomes.append({"id": event_id, "source_url": url, "status": "deferred",
                             "search": search, "missing": sorted(COMPLETION - set(verified)),
                             "rejected": rejected})
            continue
        existing_urls = old.get("evidence_urls", [])
        new_urls = [page_url for page_url in pages
                    if page_url in used_urls and page_url != url and page_url not in existing_urls]
        if new_urls:
            updates["evidence_urls"] = [*existing_urls, *new_urls]
        age_observation = verified.get("age", "")
        age_quote = age_observation["quote"] if isinstance(age_observation, dict) else age_observation
        for field, bound in parse_eligibility(age_quote).items():
            if field in {"age_min_months", "age_max_months"}:
                continue
            if updates.get(field, old.get(field)) != bound:
                rejected.append(field)
        if COMPLETION == set(verified) and not rejected:
            updates["needs_recheck"] = False
        current = {**old, **updates}
        profile_effect = profiles.enrich(old, current, observed_amenities) if profiles else None
        fields = {field: {"before": old.get(field), "after": current.get(field)}
                  for field in sorted(set(updates) | (AMENITY_FIELDS | {PROVENANCE} if profiles else set()))
                  if old.get(field) != current.get(field)}
        if fields:
            replacements[event_id] = current
            change = {"id": event_id, "fields": fields}
            if profile_effect and profile_effect["guard_fields"]:
                change["venue_profile_guard_fields"] = profile_effect["guard_fields"]
            changed.append(change)
        outcomes.append({"id": event_id, "source_url": url, "status": status, "search": search,
                         "identity_quote": result.get("identity_quote"), "completion": verified,
                         "supporting_pages": {page_url: capture["identity_quote"]
                                              for page_url, capture in result.get("supporting_pages", {}).items()},
                         "missing": sorted(COMPLETION - set(verified)), "rejected": rejected,
                         **({"venue_profile": profile_effect} if profile_effect else {}),
                         "fields": {field: observation for field, observation in evidence.items()
                                    if field not in rejected}})
    updated = [replacements.get(row["id"], row) for row in rows]
    if changed:
        # Legacy rows can have missing URLs. Validate each patched record and
        # leave untouched records as read from the baseline.
        validate_events(list(replacements.values()), require_source_url=False)
    return {**catalog, "events": updated}, changed, outcomes


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("select", "apply"))
    parser.add_argument("manifest", nargs="?", type=Path)
    parser.add_argument("--require-search", action="store_true")
    args = parser.parse_args()
    baseline = run(["git", "rev-parse", "HEAD"])
    catalog_path = Path(CATALOG)
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    if args.action == "select":
        print(dump({"baseline": baseline, "events": selected(catalog["events"])}), end="")
        return
    updated, changed, outcomes = build_recheck(
        catalog, baseline, json.loads(args.manifest.read_text(encoding="utf-8")),
        require_search=args.require_search, evidence_root=args.manifest.parent / "evidence",
        profiles=VenueProfiles.load(Path.cwd()),
    )
    if changed:
        directory = Path("data/discovery/reports")
        directory.mkdir(parents=True, exist_ok=True)
        name = "refresh-recheck-" + baseline[:12]
        sql = generate_sql(catalog["events"], [], changed, [])
        (directory / (name + ".sql")).write_text(sql, encoding="utf-8")
        (directory / (name + ".json")).write_text(
            dump({"baseline": baseline, "changes": changed, "outcomes": outcomes}), encoding="utf-8"
        )
        catalog_path.write_text(dump(updated), encoding="utf-8")
    print(dump({"changed": len(changed), "outcomes": outcomes}), end="")


if __name__ == "__main__":
    main()
