ADR-0003 — One workspace for each trip
======================================

.. adr:: Consolidate trip planning around three sections
   :id: ADR-0003
   :status: implemented
   :links: REQ-003, REQ-005, REQ-006, REQ-007, REQ-008, SPEC-008, IMPL-008

   The family list already provides a direct route into a trip. Search and
   saved bookmarks led to different forms. Eight sections hid useful actions
   on a phone, including document import and adding a first activity.

   **Decision.** Keep one family list and one trip URL. Itinerary owns day
   entries and notes. Bookings owns confirmations, links and costs. Checklist
   owns tasks, packing and suggestions. Put edit, print, duplicate and guarded
   delete actions at trip level. Keep earlier POST and bookmark addresses for
   compatibility. Keep stored plans and both family feeds in SQLite.

   **Consequences.** Each save describes which field groups changed. The
   browser queues writes, waits before leaving and offers a retry on failure.
   A price has one editor per booking. Suggestions never repopulate a removed
   item on open. Flask-WTF protects form and fetch requests. Deploy its two
   pure Python packages with the planner's other dependencies before restart.

   **Scope exceptions.** The existing route module and smart trip service
   remain above the project size limit. Both shrink in this change. Separate
   presentation helpers and template partials keep new work out of the older
   forms. The existing PDF and image library advisory findings and the
   existing static analysis findings need a separate dependency and platform
   review. The UI update leaves those packages and the network listener
   unchanged. See :doc:`../reports/security` and :doc:`../reports/mutation`.
