Implementation
==============

Pointers from requirements/specs into the actual code. Each ``IMPL-`` names a
file and symbol; the corresponding source docstring echoes the ID in its
``Needs:`` footer.

.. impl:: Flask landing page route
   :id: IMPL-001
   :status: implemented
   :links: SPEC-001
   :implements: REQ-001

   ``app.home`` in ``app.py`` — renders ``templates/index.html``.

.. impl:: Weekend plan persistence
   :id: IMPL-002
   :status: implemented
   :links: SPEC-002
   :implements: REQ-002

   ``database.ensure_trips_schema``, ``database.upsert_trip``,
   ``database.fetch_plan``, and ``database.fetch_plans_for_kind`` in
   ``database.py``.

.. impl:: Holiday planning hub
   :id: IMPL-003
   :status: implemented
   :links: SPEC-003
   :implements: REQ-003, UC-001

   ``app.holiday_planning``, ``app.smart_trip_new``,
   ``app._new_empty_plan``, and ``app._duplicate_plan_without_dates`` in
   ``app.py``.

.. impl:: Reusable checklist and search helpers
   :id: IMPL-004
   :status: implemented
   :links: SPEC-004
   :implements: REQ-004

   ``app._sync_checklist_auto_headers``, ``app._normalize_checklist_text``,
   ``app._calendar_dates_for_plan``, ``app.search``, and
   ``app._trip_matches`` in ``app.py``.

.. impl:: At a glance timeline service
   :id: IMPL-005
   :status: implemented
   :links: SPEC-005
   :implements: REQ-005

   ``app.home`` and ``templates/partials/home_trip_list.html`` render the
   selected family’s trip links and date labels.

.. impl:: Smart trip workspace
   :id: IMPL-006
   :status: implemented
   :links: SPEC-006
   :implements: REQ-006, UC-003

   ``app.smart_trip_new`` and ``app.trip_workspace`` in ``app.py`` render
   ``templates/trip_workspace.html``. Assistant and parsing logic lives in
   ``trip_planner.services.smart_trip``. Public phone and website lookup is
   ``trip_planner.services.place_lookup.lookup_public_contact``.

.. impl:: Family copies and selective plan delete
   :id: IMPL-007
   :status: implemented
   :links: SPEC-007
   :implements: REQ-007, UC-004

   ``trip_planner.services.households`` and the ``home``,
   ``copy_trip_for_household``, and ``clear_plans`` views in ``app.py``.
   Templates: ``templates/index.html``, ``templates/partials/home_trip_list.html``,
   and ``templates/clear_plans.html``.

.. impl:: Single trip editor
   :id: IMPL-008
   :status: implemented
   :links: SPEC-008
   :implements: REQ-008, UC-005

   ``app.trip_workspace`` in ``app.py`` renders ``templates/trip_workspace.html``.
   ``trip_planner/services/workspace.py`` supplies ``trip_timing`` and form
   helpers. ``static/js/trip-workspace.js`` queues saves and navigates tabs.
   ``static/js/trip-editors.js`` manages activities, costs and checklist rows.

.. impl:: Device-led dark mode
   :id: IMPL-009
   :status: implemented
   :links: SPEC-009
   :implements: REQ-009, UC-006

   Colour custom properties and the dark ``@media`` block are in
   ``static/css/style.css``; ``static/css/workspace.css`` uses them. The
   ``color-scheme`` and ``theme-color`` meta tags are in ``templates/base.html``.
