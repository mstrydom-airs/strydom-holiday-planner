Specifications
==============

Detailed designs that elaborate one or more requirements.

.. spec:: Landing page
   :id: SPEC-001
   :status: implemented
   :links: REQ-001

   The landing page is rendered by ``app.home`` and uses ``templates/index.html``.
   It loads in under 200 ms on a development laptop.

.. spec:: Weekend plan persistence
   :id: SPEC-002
   :status: implemented
   :links: REQ-002

   Weekend plans are stored in SQLite via parameterised queries in
   ``database.py``. See :need:`ADR-0002` for the ORM-vs-raw decision.

.. spec:: Holiday planning launch flow
   :id: SPEC-003
   :status: implemented
   :links: REQ-003, UC-001

   Old launch bookmarks redirect to My trips. The New trip dialogue posts
   to ``app.smart_trip_new``. Duplicate trip creates a fresh copy with
   trip, leg and booking dates cleared and opens Edit trip.

.. spec:: Searchable reusable planning aids
   :id: SPEC-004
   :status: implemented
   :links: REQ-004

   Shared checklist content is stored in the Flask session by
   transport/accommodation pair. Saved trip selections build an automatic header
   while preserving numbered user checklist items. ``app.search`` scans saved
   trip dictionaries plus reusable checklist and things-to-do session data.

.. spec:: At a glance timeline service and layout
   :id: SPEC-005
   :status: implemented
   :links: REQ-005

   The home view supplies family lists to ``templates/index.html``.
   Each link shows the trip name and dates. The timing filter adds a
   countdown to scheduled trips, including a label for travel in progress.

.. spec:: Smart trip workspace
   :id: SPEC-006
   :status: implemented
   :links: REQ-006, UC-003

   ``app.smart_trip_new`` creates a blank saved plan and opens
   ``app.trip_workspace``. The workspace stores extra JSON fields on the existing
   trip payload: ``plan_category``, ``planner_profile``, ``booking_items``
   (check-in date, check-out date, check-in time, and check-out time per stay),
   ``task_items``, ``budget_items``, ``document_items``,
   ``booking_import_text``, ``important_links``, ``packing_items``, and
   ``assistant_notes``. The Bookings section accepts pasted text or multiple
   files. It extracts bookings, dates, tasks, links and estimates. It can
   look up missing public contacts without submitting confirmation numbers.
   Stay legs appear even before a booking confirmation arrives.
   Packing and task suggestions are optional. Print trip builds a family
   pack with booking details, costs, documents, activities and notes.

.. spec:: Separate family copies and selective delete
   :id: SPEC-007
   :status: implemented
   :links: REQ-007, UC-004

   ``trip_planner.services.households`` tags a plan from the traveler names saved
   on it. The home list for Mario & Esme or Reuben & Vanessa shows only that
   family's trips. New trip selects one of those two family groups and stores
   companion names in ``travelers_other``. The list shows dates under the title.
   Other travellers appear inside the trip. Home Assistant serves the app at
   ``/travel-hub/`` and reads ``/calendar/mario-esme.ics`` and
   ``/calendar/reuben-vanessa.ics`` from ``/config/trip_planner/travel_hub.db``.
   ``scripts/sync_ha_planner.py`` reads trips from the NUC into this repo, then
   copies this repo's planner and ``travel_hub.db`` to the NUC and restarts the
   app. This repo is the copy Home Assistant serves after that sync.
   ``app.clear_plans`` deletes only posted trip ids.
   ``app.clear_session`` redirects there and deletes nothing.

.. spec:: Three sections with serial autosave
   :id: SPEC-008
   :status: verified
   :links: REQ-008, UC-005

   The workspace maps previous tab fragments onto three panels. The browser
   waits for pending saves before navigating, importing or printing. Each
   submission identifies the changed sections. The server refreshes the
   summary, timeline and suggestions while editors keep focus. The cost
   summary reads booking prices and adds independent estimates per currency.
   Each checklist row submits its own tick. New packing suggestions require
   an explicit choice. More trip actions holds print, duplicate and delete.

.. spec:: Colour variables with a dark set
   :id: SPEC-009
   :status: implemented
   :links: REQ-009, UC-006

   ``static/css/style.css`` declares every colour as a custom property on
   ``:root``. A ``screen and (prefers-color-scheme: dark)`` block replaces them,
   so print keeps the light set. ``.coast`` and ``.trip-head`` redeclare the
   light set because their illustrations have a light sky. ``color-scheme``
   and two ``theme-color`` meta tags in ``templates/base.html`` match the
   browser controls and address bar.
