"""Generate readable PostgreSQL DML from a catalog diff; never connect to DB."""
import math

FIELDS = ("id", "csv_sequence", "title", "venue_name", "venue_detail", "address", "locality",
          "region", "category", "source", "source_event_id", "starts_at", "ends_at", "age_min_months",
          "age_max_months", "age_year_min", "age_year_max", "age_year_basis", "elem_grade_min", "elem_grade_max", "indoor", "price_text", "price_type", "reservation_required",
          "reservation_status", "guardian_required", "stroller_friendly", "nursing_room", "parking",
          "operating_hours_text", "stroller_details", "nursing_room_details", "parking_details",
          "tags", "summary", "source_url", "last_checked_at", "needs_recheck", "evidence_urls")
DATE_FIELDS = {"starts_at", "ends_at", "last_checked_at"}


def literal(value):
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    if isinstance(value, (int, float)):
        if not math.isfinite(value):
            raise ValueError("SQL numbers must be finite")
        return str(value)
    if isinstance(value, str):
        if "\x00" in value:
            raise ValueError("PostgreSQL text cannot contain NUL")
        escaped = value.replace("'", "''")
        if "\\" in escaped:
            return "E'" + escaped.replace("\\", "\\\\") + "'"
        return "'" + escaped + "'"
    if isinstance(value, list) and all(isinstance(item, str) for item in value):
        return "ARRAY[" + ", ".join(literal(item) for item in value) + "]::text[]"
    raise ValueError(f"unsupported SQL value type: {type(value).__name__}")


def field_value(key, value):
    return ("DATE " if key in DATE_FIELDS and value is not None else "") + literal(value)


def matching_values(values):
    return " AND ".join(f'"{key}" IS NOT DISTINCT FROM {field_value(key, value)}'
                        for key, value in sorted(values.items()))


def generate_sql(baseline, added, changed, expired):
    """Git holds the baseline; SQL contains only the reviewed assignments."""
    baseline_by_id = {e["id"]: e for e in baseline}
    guards = []
    statements = ["-- No schema changes (DDL) required; apply existing Prisma migrations first.",
        "-- Review before executing. New events are published; existing DB-owned fields are preserved.",
        "BEGIN;"]
    for change in changed:
        fields = sorted(set(change["fields"]) & (set(FIELDS) - {"id"}))
        if not fields:
            continue
        row_filter = "id = " + literal(change["id"])
        if change.get("venue_profile_guard_fields"):
            old = baseline_by_id[change["id"]]
            guarded = set(change["venue_profile_guard_fields"]) | {
                "source", "source_event_id", "venue_name", "address",
            }
            before = {key: old.get(key) for key in guarded}
            after = {key: change["fields"].get(key, {}).get("after", before[key]) for key in guarded}
            old_match, new_match = matching_values(before), matching_values(after)
            guards.append(
                f"  IF NOT EXISTS (SELECT 1 FROM public.events WHERE {row_filter}\n"
                f"    AND (({old_match}) OR ({new_match}))) THEN\n"
                f"    RAISE EXCEPTION {literal('Unexpected venue profile baseline: ' + change['id'])};\n"
                "  END IF;"
            )
            if before != after:
                row_filter += f" AND NOT ({new_match})"
        assignments = []
        for key in fields:
            delta = change["fields"][key]
            value = field_value(key, delta["after"])
            if key == "evidence_urls":
                previous = delta["before"] or []
                added_urls = literal([url for url in delta["after"] if url not in previous])
                value = (
                    'ARRAY(SELECT url FROM unnest("evidence_urls" || '
                    + added_urls
                    + ') WITH ORDINALITY AS evidence(url, position) GROUP BY url ORDER BY min(position))'
                )
            assignments.append(f'  "{key}" = {value}')
        assignments.append("  updated_at = CURRENT_TIMESTAMP")
        statements.append("UPDATE public.events\nSET\n" + ",\n".join(assignments)
                          + "\nWHERE " + row_filter + ";")
    for row in added:
        fields = [key for key in FIELDS if key in row]
        columns = [f'  "{key}"' for key in fields] + ["  publication_status", "  updated_at"]
        values = ["  " + field_value(key, row[key]) for key in fields] + ["  'draft'", "  CURRENT_TIMESTAMP"]
        statements.append("INSERT INTO public.events (\n" + ",\n".join(columns) + ")\nVALUES (\n"
                          + ",\n".join(values) + ")\nON CONFLICT (id) DO NOTHING;")
    for row in expired:
        if row["id"] not in baseline_by_id:
            continue  # Newly discovered ended records were never in the catalog.
        statements.append("UPDATE public.events\nSET publication_status = 'archived',\n"
                          + "    ends_at = " + field_value("ends_at", row["ends_at"]) + ",\n"
                          + "    updated_at = CURRENT_TIMESTAMP\nWHERE id = " + literal(row["id"])
                          + " AND publication_status = 'published';")
    if guards:
        body = "BEGIN\n" + "\n".join(guards) + "\nEND;"
        delimiter = "$venue_profile$"
        while delimiter in body:
            delimiter = delimiter[:-1] + "_$"
        statements[3:3] = ["LOCK TABLE public.events IN SHARE ROW EXCLUSIVE MODE;",
                           f"DO {delimiter}\n{body}\n{delimiter};"]
    statements.append("COMMIT;\n")
    return "\n\n".join(statements)
