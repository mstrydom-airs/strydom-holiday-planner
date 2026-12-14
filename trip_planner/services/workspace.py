"""Small presentation helpers shared by the trip list and workspace.

Needs: REQ-008, SPEC-008, IMPL-008, TEST-022
"""

from __future__ import annotations

import gzip
from datetime import date
from http import HTTPStatus
from typing import Any

from flask import Flask, Response, request
from flask_wtf import CSRFProtect  # type: ignore[import-untyped]


def register_workspace(app: Flask) -> None:
    """Keep form protection compatible with the existing Home Assistant runtime.

    Needs: REQ-008, ADR-0003, TEST-022
    """
    # A family may leave a trip open between planning sessions.
    app.config["WTF_CSRF_TIME_LIMIT"] = None
    CSRFProtect(app)
    app.template_filter("trip_timing")(trip_timing)
    app.after_request(_compress_asset)


def _compress_asset(response: Response) -> Response:
    """Keep phone downloads small. Only public static text assets are eligible."""
    # Home Assistant decodes upstream gzip but forwards its encoding header.
    # Let the proxy own compression whenever the app is mounted below a prefix.
    if request.script_root:
        return response
    if request.endpoint != "static" or response.mimetype not in {
        "text/css",
        "text/javascript",
        "application/javascript",
        "image/svg+xml",
    }:
        return response
    response.vary.add("Accept-Encoding")
    if (
        response.status_code == HTTPStatus.OK
        and request.accept_encodings["gzip"]
        and request.method == "GET"
    ):
        response.direct_passthrough = False
        response.set_data(gzip.compress(response.get_data(), compresslevel=4, mtime=0))
        response.headers["Content-Encoding"] = "gzip"
        response.headers.pop("ETag", None)
    return response


def _day(value: str | None) -> date | None:
    try:
        return date.fromisoformat(value or "")
    except ValueError:
        return None


def trip_timing(plan: dict[str, Any], kind: str, today: date | None = None) -> dict[str, Any]:
    """Describe a trip without guessing dates for unscheduled plans.

    Needs: REQ-008, TEST-022
    """
    start = _day(plan.get("trip_start" if kind == "extended" else "start_date"))
    end = _day(plan.get("trip_end" if kind == "extended" else "end_date")) or start
    today = today or date.today()
    art = "mountains" if plan.get("plan_category") == "Caravan trip" else "bay"
    if start and art == "bay":
        art = ("bay", "palms", "cape", "dusk")[(start.month + start.day) % 4]
    if plan.get("plan_category") in {"Hotel", "Holiday overseas"}:
        art = "city"
    info = {"art": art, "current": False, "when": "", "duration": ""}
    if not start or not end or end < start:
        return info
    nights = (end - start).days
    info["duration"] = f"{nights} nights" if nights > 1 else ("1 night" if nights else "Day trip")
    if start <= today <= end:
        info.update(current=True, when="In progress" if start < today else "Today")
    elif start > today:
        days = (start - today).days
        info["when"] = "Tomorrow" if days == 1 else f"In {days} days"
    return info


def packing_rows(form: Any) -> list[dict[str, Any]]:
    """Pair each line with its own tick, even when a packed item is renamed.

    Needs: REQ-008, TEST-022
    """
    return [
        {"text": text.strip(), "packed": packed == "1", "source": "workspace"}
        for text, packed in zip(form.getlist("packing_item"), form.getlist("packed"), strict=False)
        if text.strip()
    ]


def booking_rows(rows: list[dict[str, str]]) -> list[dict[str, str]]:
    """Ignore rows containing only the default currency and estimate selection.

    Needs: REQ-008, TEST-022
    """
    return [
        row
        for row in rows
        if any(val for key, val in row.items() if key not in {"cost_currency", "cost_status"})
    ]
