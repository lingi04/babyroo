"""Normalize only the eligibility units the organizer actually states."""
import re

AGE_PAIRS = (
    ("age_min_months", "age_max_months", 0, None),
    ("age_year_min", "age_year_max", 0, None),
    ("elem_grade_min", "elem_grade_max", 1, 6),
)
AGE_BOUNDS = {key for lower, upper, _, _ in AGE_PAIRS for key in (lower, upper)}
AGE_FIELDS = AGE_BOUNDS | {"age_year_basis"}
YEAR_PREFIXES = {
    "international": r"만\s*(?:나이\s*)?",
    "korean_counting": r"세는\s*나이\s*",
    "calendar_year": r"연\s*나이\s*",
}


def inclusive_bound(number, qualifier):
    return int(number) + (qualifier == "초과") - (qualifier == "미만")
GRADE = r"초(?:등학교|등학생|등)?\s*\(?\s*"
SEPARATOR = r"[~～–\-]"


def age_value_valid(field, value):
    for low, high, minimum, maximum in AGE_PAIRS:
        if field in (low, high):
            return (type(value) is int and minimum <= value
                    and (maximum is None or value <= maximum))
    return False


def invalid_age_fields(row):
    invalid = set()
    for lower, upper, _, _ in AGE_PAIRS:
        low, high = row.get(lower), row.get(upper)
        for field, value in ((lower, low), (upper, high)):
            if value is not None and not age_value_valid(field, value):
                invalid.add(field)
        if type(low) is int and type(high) is int and low > high:
            invalid.update((lower, upper))
    return invalid


def bounds(text, unit, prefix=""):
    number = r"(\d+)"
    right_prefix = rf"(?:{prefix})?" if prefix else ""
    range_match = re.search(
        prefix + number + rf"\s*(?:{unit})?\s*(이상|부터|초과)?\s*{SEPARATOR}\s*"
        + right_prefix + number + rf"\s*{unit}\s*(이하|까지|미만)?",
        text,
    ) or re.search(
        prefix + number + rf"\s*{unit}\s*(이상|부터|초과)\s*(?:[,·]|및)?\s*"
        + right_prefix + number + rf"\s*{unit}\s*(이하|까지|미만)",
        text,
    )
    if range_match:
        return inclusive_bound(range_match[1], range_match[2]), inclusive_bound(range_match[3], range_match[4])
    if len(re.findall(number + rf"\s*{unit}", text)) > 1:
        return None, None
    match = re.search(prefix + number + rf"\s*{unit}\s*(이상|이하|미만|초과|부터|까지)?", text)
    if not match:
        return None, None
    count, qualifier = int(match[1]), match[2]
    if qualifier in ("이상", "부터", "초과"):
        return inclusive_bound(count, qualifier), None
    if qualifier in ("이하", "까지", "미만"):
        return None, inclusive_bound(count, qualifier)
    return count, count


def parse_eligibility(text):
    text = text.replace("\xa0", " ")
    has_grade = bool(re.search(GRADE + r"\d|초등학생", text))
    # Alternatives and grade-to-age spans require the original wording.
    if re.search(r"또는|혹은|거나|\||(?:개월|세|학년|초등학생)\s*/", text) or re.search(
        rf"(?:개월|세)\s*{SEPARATOR}\s*{GRADE}\d", text
    ):
        return {}
    bases = [basis for basis, prefix in YEAR_PREFIXES.items()
             if re.search(prefix + r"\d", text)]
    if len(bases) > 1:
        return {}
    basis = bases[0] if bases else "unspecified"
    prefix = YEAR_PREFIXES.get(basis, "")
    month_to_year = re.search(
        rf"(\d+)\s*개월\s*(이상|부터|초과)?\s*{SEPARATOR}\s*"
        + prefix + r"(\d+)\s*세\s*(이하|까지|미만)?", text,
    )
    if month_to_year and not has_grade:
        year_max = inclusive_bound(month_to_year[3], month_to_year[4])
        if year_max < 0:
            return {}
        return {"age_min_months": inclusive_bound(month_to_year[1], month_to_year[2]),
                "age_year_max": year_max, "age_year_basis": basis}
    if re.search(rf"개월\s*{SEPARATOR}.*?세|세\s*{SEPARATOR}\s*\d+\s*개월", text):
        return {}
    month_pair = bounds(text, "개월")
    year_pair = bounds(text, "세", prefix)
    # A basis may carry to the right endpoint of a recognized range. Do
    # not apply it to a separate, unlabeled age or drop that age silently.
    year_tokens = re.findall(r"\d+\s*세", text)
    if len(year_tokens) > 1 and None in year_pair:
        return {}
    grade_pair = bounds(text, "학년", GRADE) if has_grade else (None, None)
    if grade_pair == (None, None) and has_grade and re.search(r"초등학생(?:은|을)?\s*(?:이상|이하|미만|초과|부터|까지|제외|불가)", text):
        return {}
    if grade_pair == (None, None) and has_grade and "초등학생" in text:
        grade_pair = (1, 6)
    pairs = (month_pair, year_pair, grade_pair)
    if sum(pair != (None, None) for pair in pairs) > 1 and not re.search(r"이고|이면서|동시에|\s및\s", text):
        return {}
    result = {key: value for (low, high, _, _), pair in zip(AGE_PAIRS, pairs)
              for key, value in zip((low, high), pair) if value is not None}
    if year_pair != (None, None):
        result["age_year_basis"] = basis
    return {} if invalid_age_fields(result) else result
