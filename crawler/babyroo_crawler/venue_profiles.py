"""Reviewed location defaults for catalog refreshes."""
from __future__ import annotations

import json
import unicodedata
from pathlib import Path
from urllib.parse import urlsplit

PROFILE_PATH = Path("data/discovery/venue-profiles.json")
PROVENANCE = "venue_profile_sources"
AMENITY_PAIRS = (
    ("parking", "parking_details"),
    ("stroller_friendly", "stroller_details"),
    ("nursing_room", "nursing_room_details"),
)
FLAGS = {flag for flag, _ in AMENITY_PAIRS}
AMENITY_FIELDS = {field for pair in AMENITY_PAIRS for field in pair}


def normalize(value):
    return " ".join(unicodedata.normalize("NFC", value or "").casefold().split())


def location(event):
    return normalize(event.get("venue_name")), normalize(event.get("address"))


def blank(value):
    return value is None or isinstance(value, str) and not value.strip()


def inherited(event, key):
    entry = event.get(PROVENANCE, {}).get(key)
    return (isinstance(entry, dict) and isinstance(entry.get("profile_id"), str)
            and entry.get("value") == event.get(key)
            and not blank(event.get(key)))


def _valid_value(field, value):
    return type(value) is bool if field in FLAGS else isinstance(value, str) and bool(value.strip())


def _unique_object(items):
    result = {}
    for key, value in items:
        if key in result:
            raise ValueError(f"duplicate venue profile JSON key: {key}")
        result[key] = value
    return result


class VenueProfiles:
    def __init__(self, payload):
        self.aliases = {}
        self.events = {}
        self.profiles = {}
        self.names = set()
        self.addresses = set()
        if (not isinstance(payload, dict) or set(payload) != {"schema_version", "profiles"}
                or type(payload["schema_version"]) is not int or payload["schema_version"] != 1
                or not isinstance(payload["profiles"], list)):
            raise ValueError("invalid venue profiles schema")
        for profile in payload["profiles"]:
            self._register(profile)

    @classmethod
    def load(cls, root):
        path = root / PROFILE_PATH
        if not path.exists():
            return cls({"schema_version": 1, "profiles": []})
        return cls(json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=_unique_object))

    def _register(self, profile):
        expected = {"id", "aliases", "event_ids", "evidence_urls", "amenities"}
        if not isinstance(profile, dict) or set(profile) != expected:
            raise ValueError("invalid venue profile")
        profile_id = profile["id"]
        if not isinstance(profile_id, str) or not profile_id.strip() or profile_id in self.profiles:
            raise ValueError("missing or duplicate venue profile ID")
        for key in ("aliases", "event_ids", "evidence_urls"):
            if not isinstance(profile[key], list):
                raise ValueError(f"{profile_id}: expected {key} array")
        if not profile["aliases"] or not profile["event_ids"]:
            raise ValueError(f"{profile_id}: missing aliases or source event IDs")
        amenities = profile["amenities"]
        if not isinstance(amenities, dict) or not amenities or any(
                key not in AMENITY_FIELDS or not _valid_value(key, value)
                for key, value in amenities.items()):
            raise ValueError(f"{profile_id}: invalid venue amenities")
        for url in profile["evidence_urls"]:
            try:
                parts = urlsplit(url) if isinstance(url, str) else None
                valid = parts and parts.scheme in {"http", "https"} and parts.hostname and not (
                    parts.username or parts.password or any(char.isspace() for char in url))
            except ValueError:
                valid = False
            if not valid:
                raise ValueError(f"{profile_id}: invalid evidence URL")
        for alias in profile["aliases"]:
            if (not isinstance(alias, dict) or set(alias) != {"venue_name", "address"}
                    or not all(isinstance(value, str) and value.strip() for value in alias.values())):
                raise ValueError(f"{profile_id}: invalid venue alias")
            key = location(alias)
            if key in self.aliases:
                raise ValueError(f"{profile_id}: duplicate venue alias {key}")
            self.aliases[key] = profile_id
            self.names.add(key[0])
            self.addresses.add(key[1])
        for event_id in profile["event_ids"]:
            if not isinstance(event_id, str) or not event_id.strip() or event_id in self.events:
                raise ValueError(f"{profile_id}: missing or duplicate event ID")
            self.events[event_id] = profile_id
        self.profiles[profile_id] = profile

    def match(self, event):
        key = location(event)
        matched = self.aliases.get(key)
        pinned = self.events.get(event.get("id"))
        if matched:
            return matched if not pinned or pinned == matched else None
        if pinned and not all(key):
            for alias in self.profiles[pinned]["aliases"]:
                if all(not actual or actual == expected
                       for actual, expected in zip(key, location(alias))):
                    return pinned
        return None

    def enrich(self, previous, current, observed):
        """Mutate a merged row and describe any venue-profile effects and SQL guards."""
        prior_sources = previous.get(PROVENANCE, {})
        if not self.profiles and not prior_sources:
            return None
        matched = self.match(current)
        name, address = location(current)
        unresolved = matched is None and (
            name in self.names or address in self.addresses or current.get("id") in self.events
        )
        sources = {}
        fields_to_guard = set()
        removed = []
        location_changed = location(previous) != location(current)
        identity_changed = location_changed or (
            bool(self.profiles) and self.match(previous) != matched
        )
        for flag, detail in AMENITY_PAIRS:
            flag_changed = flag in observed and current.get(flag) != previous.get(flag)
            event_claims_detail = detail in observed and flag not in observed
            for key in (flag, detail):
                entry = prior_sources.get(key)
                if not inherited(previous, key):
                    continue
                if key in observed:
                    if current.get(key) != previous.get(key):
                        fields_to_guard.update((flag, detail))
                    continue
                incompatible = (key == detail and flag_changed) or (key == flag and event_claims_detail)
                if incompatible or (identity_changed and entry["profile_id"] != matched):
                    current.pop(key, None)
                    fields_to_guard.update((flag, detail))
                    removed.append(key)
                else:
                    sources[key] = entry

        filled = []
        profile = self.profiles.get(matched)
        if profile:
            defaults = profile["amenities"]
            for flag, detail in AMENITY_PAIRS:
                event_flag = current.get(flag)
                event_detail = current.get(detail)
                profile_flag = defaults.get(flag)
                if ((event_flag is not None and profile_flag is not None and event_flag != profile_flag)
                        or (event_flag is None and not blank(event_detail) and detail not in sources)):
                    continue
                for key in (flag, detail):
                    if key not in defaults or not blank(current.get(key)):
                        continue
                    if key == detail and event_flag is False and profile_flag is not False:
                        continue
                    value = defaults[key]
                    current[key] = value
                    sources[key] = {"profile_id": matched, "value": value}
                    fields_to_guard.update((flag, detail))
                    filled.append(key)
        if sources:
            current[PROVENANCE] = sources
        else:
            current.pop(PROVENANCE, None)
        legacy = sorted(
            key for key in AMENITY_FIELDS if location_changed and previous
            and not inherited(previous, key) and key not in observed and not blank(current.get(key))
        )
        if not filled and not removed and not legacy and not fields_to_guard and not unresolved:
            return None
        return {
            "profile_id": matched,
            "filled": sorted(filled),
            "removed": sorted(removed),
            "review_carried_fields": legacy,
            "evidence_urls": profile["evidence_urls"] if profile and filled else [],
            "guard_fields": sorted(fields_to_guard),
            **({"reason": "venue_profile_match_unconfirmed"} if unresolved else {}),
        }
