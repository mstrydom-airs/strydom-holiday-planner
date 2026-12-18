"""Integration checks for the three-section trip editor.

Needs: REQ-008, SPEC-008, TEST-022
"""

from __future__ import annotations

import gzip
import re
from datetime import date
from typing import Any

import pytest
from flask.testing import FlaskClient

import app as planner
from trip_planner.services.workspace import trip_timing


def _create(client: FlaskClient) -> str:
    response = client.post(
        "/smart-trip/new",
        data={
            "title": "Coast holiday",
            "trip_kind": "weekend",
            "travelers": "mario_esme",
            "start_date": "2027-05-01",
            "end_date": "2027-05-03",
        },
    )
    return str(response.headers["Location"])


def _plan(url: str) -> dict[str, Any]:
    return dict(planner._find_plan("weekend", url.split("/")[-1]))


def test_workspace__saved_trip__three_sections_and_direct_links(flask_client: FlaskClient) -> None:
    """Home, bookmarks and search use the same editor.

    Needs: REQ-008, TEST-022
    """
    url = _create(flask_client)
    page = flask_client.get(url).text
    assert re.findall(r'data-workspace-tab="(\w+)"', page) == [
        "itinerary",
        "bookings",
        "checklist",
    ]
    assert f'href="{url}"' in flask_client.get("/search?q=coast").text
    assert f'href="{url}"' in flask_client.get("/").text
    assert flask_client.get("/weekend?trip=" + url.split("/")[-1]).location == url
    assert "Holiday Details" not in page
    assert "data-edit-day" in page
    assert "data-paste" in page
    assert _plan(url)["task_items"] == []
    assert page.index("Delete Trip") < page.index("data-workspace-tab")


def test_autosave__different_tabs__preserves_booking_and_daily_notes(
    flask_client: FlaskClient,
) -> None:
    """Rapid tab changes only save the groups that were edited.

    Needs: REQ-008, TEST-022
    """
    url = _create(flask_client)
    booking = flask_client.post(
        url,
        data={
            "autosave": "1",
            "changed": "bookings",
            "booking_name": ["River cruise", ""],
            "booking_cost": ["87.50", ""],
            "booking_cost_currency": ["AUD", "AUD"],
            "booking_cost_status": ["confirmed", "estimated"],
            "booking_date": ["2027-05-02", ""],
        },
    )
    assert "River cruise" in booking.get_json()["timeline"]
    for day in ["01", "03"]:
        flask_client.post(
            url,
            data={"changed": "itinerary", f"planner_day_2027-05-{day}": "Explore"},
        )
    saved = flask_client.post(
        url,
        data={
            "autosave": "1",
            "changed": "checklist",
            "booking_cost": "1",
            "title": "Stale edit",
            "packing_rows": "1",
            "packing_item": ["2 hats", "", "Towel"],
            "packed": ["1", "1", "0"],
            "task_text": "Call hotel",
            "task_status": "Done",
        },
    )
    assert saved.get_json()["ok"]
    plan = _plan(url)
    assert plan["title"] == "Coast holiday"
    assert len(plan["booking_items"]) == 1
    assert plan["booking_items"][0]["cost"] == "87.50"
    assert plan["planner_days"] == {"2027-05-01": "Explore", "2027-05-03": "Explore"}
    assert plan["task_items"][0]["status"] == "Done"
    assert [(x["text"], x["packed"]) for x in plan["packing_items"]] == [
        ("2 hats", True),
        ("Towel", False),
    ]


def test_delete__last_item__stays_removed_after_reopen(flask_client: FlaskClient) -> None:
    """Suggestions are optional and never recreate deleted rows.

    Needs: REQ-008, TEST-022
    """
    url = _create(flask_client)
    flask_client.post(url, data={"task_text": "Check weather and adjust packing"})
    flask_client.post(url, data={"changed": "checklist", "packing_rows": "1"})
    page = flask_client.get(url).text
    assert '<textarea name="task_text"' in page
    assert "Check weather and adjust packing</textarea>" not in page
    assert "Check weather and adjust packing</button>" in page


def test_import__paste_and_duplicate__keeps_original(flask_client: FlaskClient) -> None:
    """Use the same extraction path for confirmations and keep the original intact.

    Needs: REQ-008, TEST-022
    """
    url = _create(flask_client)
    result = flask_client.post(
        url + "/import-itinerary", data={"confirmation": "1 May 2027\nLagoon Hotel"}
    )
    assert result.get_json()["summary"]["bookings"] == 1
    flask_client.post(
        url, data={"changed": "checklist", "task_text": "Review", "task_status": "Done"}
    )
    assert "Pasted confirmation" in flask_client.get(url).text
    clone = flask_client.post(url + "/duplicate")
    assert clone.headers["Location"].endswith("#edit")
    copied = _plan(clone.headers["Location"].split("#")[0])
    assert copied["title"] == "Coast holiday (copy)"
    assert copied["start_date"] == ""
    assert copied["booking_items"][0]["date"] == ""
    assert copied["task_items"][0]["status"] == "To do"
    assert _plan(url)["task_items"][0]["status"] == "Done"


@pytest.mark.parametrize(
    ("start", "end", "duration", "when"),
    [
        ("", "", "", ""),
        ("2027-05-03", "2027-05-01", "", ""),
        ("2027-05-01", "2027-05-01", "Day trip", "Today"),
        ("2027-04-29", "2027-05-01", "2 nights", "In progress"),
        ("2027-04-29", "2027-04-30", "1 night", ""),
        ("2027-05-02", "2027-05-03", "1 night", "Tomorrow"),
        ("2027-05-04", "2027-05-08", "4 nights", "In 3 days"),
    ],
)
def test_timing__day_boundaries__uses_trip_window(
    start: str, end: str, duration: str, when: str
) -> None:
    """Cover dates before, during and after the trip.

    Needs: REQ-008, TEST-022
    """
    plan = {"trip_start": start, "trip_end": end, "plan_category": "Hotel"}
    timing = trip_timing(plan, "extended", date(2027, 5, 1))
    assert (timing["duration"], timing["when"]) == (duration, when)


def test_csrf__creation_and_autosave__requires_session_token(
    flask_client: FlaskClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    """Check the HTML token and the request header used by file imports.

    Needs: REQ-008, TEST-022
    """
    monkeypatch.setitem(planner.app.config, "WTF_CSRF_ENABLED", True)
    home = flask_client.get("/").text
    match = re.search(r'name="csrf_token" value="([^"]+)"', home)
    assert match is not None
    token = match.group(1)
    assert flask_client.post("/smart-trip/new").status_code == 400
    created = flask_client.post("/smart-trip/new", data={"csrf_token": token, "title": "Bay"})
    url = created.headers["Location"]
    assert flask_client.post(url, data={"autosave": "1"}).status_code == 400
    valid = flask_client.post(
        url,
        data={"autosave": "1", "changed": "itinerary", "notes": "Saved"},
        headers={"X-CSRFToken": token},
    )
    assert valid.get_json()["ok"]
    assert _plan(url)["notes"] == "Saved"


@pytest.mark.parametrize(
    ("category", "start", "scene"),
    [
        ("Caravan trip", "2027-05-03", "mountains"),
        ("Hotel", "2027-05-01", "city"),
        ("Holiday overseas", "2027-05-04", "city"),
        ("Beachhouse", "2027-05-01", "cape"),
        ("Beachhouse", "2027-05-02", "dusk"),
        ("Beachhouse", "2027-05-03", "bay"),
        ("Beachhouse", "2027-05-04", "palms"),
        ("Weekend away", "", "bay"),
    ],
)
def test_trip_timing__short_breaks__stable_art_and_active_state(
    category: str, start: str, scene: str
) -> None:
    """The card keeps a consistent illustration and marks only active trips.

    Needs: REQ-008, TEST-022
    """
    plan = {"plan_category": category, "start_date": start, "end_date": "2027-05-05"}
    item = trip_timing(plan, "weekend", date(2027, 5, 3))
    assert item["art"] == scene
    assert item["current"] is (bool(start) and start <= "2027-05-03")
    if start == "2027-05-03":
        assert item["duration"] == "2 nights"


@pytest.mark.parametrize(
    "asset", ["css/style.css", "js/trip-workspace.js", "img/highlands.svg", "fonts/dm-sans.woff2"]
)
def test_static__phone_requests__compresses_text_only(
    flask_client: FlaskClient, asset: str
) -> None:
    """Gzip text assets without applying it to personalised HTML or fonts.

    Needs: REQ-008, TEST-022
    """
    path = f"/static/{asset}"
    headers = {"Accept-Encoding": "gzip"}
    encoded = flask_client.get(path, headers=headers)
    raw = flask_client.get(path, headers={"Accept-Encoding": "identity"})
    assert "Content-Encoding" not in raw.headers
    assert "Content-Encoding" not in flask_client.get("/", headers=headers).headers
    if asset.endswith("woff2"):
        assert encoded.data == raw.data
    else:
        assert "Accept-Encoding" in encoded.vary
        assert encoded.headers["Content-Encoding"] == "gzip"
        assert gzip.decompress(encoded.data) == raw.data


def test_static__home_assistant_proxy__keeps_original_encoding(flask_client: FlaskClient) -> None:
    """The proxy must never label already decoded bytes as compressed.

    Needs: REQ-008, TEST-022
    """
    response = flask_client.get(
        "/static/css/style.css",
        headers={"Accept-Encoding": "gzip, deflate"},
        environ_overrides={"SCRIPT_NAME": "/travel-hub"},
    )
    assert "Content-Encoding" not in response.headers
    assert b"@font-face" in response.data


def test_theme__dark_device__overrides_colours_on_screen_only(flask_client: FlaskClient) -> None:
    """Dark colours apply only on screen, so a printed pack stays light.

    Needs: REQ-009, TEST-023
    """
    css = flask_client.get("/static/css/style.css").get_data(as_text=True)
    dark_block = css.split("@media screen and (prefers-color-scheme: dark)", 1)[1]
    assert "--page: #0f1b1c" in dark_block.split("@media", 1)[0]


def test_theme__base_page__announces_light_and_dark(flask_client: FlaskClient) -> None:
    """The page tells the browser it supports both schemes.

    Needs: REQ-009, TEST-023
    """
    html = flask_client.get("/").get_data(as_text=True)
    assert '<meta name="color-scheme" content="light dark">' in html
