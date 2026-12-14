Accessibility and usability
===========================

Trip planner redesign, 14 December 2026
----------------------------------------

Chrome checks used an isolated SQLite database. The family selector, new trip
dialogue, search, itinerary, bookings, booking editor, trip setup, checklist
and print view returned zero WCAG 2.0 or 2.1 A/AA violations in axe-core.
This automated check cannot establish full conformance.

The layout check covered 320, 390, 520, 610, 740, 800, 980 and 1366 pixel
widths. None of the measured pages overflowed horizontally. Desktop and
phone screenshots were reviewed. The small-screen trip menu icon remains
visible at 320 pixels.

Keyboard and interaction tests covered family and trip tabs, the first
activity on an empty day, date filtering, a booking cost, task removal,
renaming a packed item, a failed save and retry, search after an edit,
confirmation import and cancelling and confirming deletion of a duplicate.
The checks use the same controls as :need:`UC-005`. No timed first-time
user study or screen reader session was performed.

Lighthouse
----------

Chrome ran with local production-mode Flask, simulated 300 ms RTT,
700 kbps throughput and 4x CPU slowdown. These scores measure a test
fixture. The Home Assistant network path and database contents can change
the timings. Standalone Flask compresses public CSS, JavaScript and SVG
files. Home Assistant handles its own encoding. A read-only Chrome check
at 375 pixels verified the live proxy, all three tabs and the actions menu.
The deployed list contained 12 trip links.

.. list-table::
   :header-rows: 1

   * - Page
     - Performance
     - Accessibility
     - Best practices
     - SEO
   * - Family list
     - 94
     - 100
     - 100
     - 100
   * - Trip workspace
     - 95
     - 100
     - 100
     - 100
   * - Search results
     - 100
     - 100
     - 100
     - 100
   * - Printable trip
     - 100
     - 100
     - 100
     - 100
   * - Delete chooser
     - 100
     - 100
     - 100
     - 100
