Requirements
============

All requirements live here as ``req`` directives. Each requirement should be
linked to at least one specification (``SPEC-``) and one test (``TEST-``).

.. req:: Home page renders
   :id: REQ-001
   :status: implemented
   :tags: web; smoke
   :links: SPEC-001
   :verifies: TEST-001

   When a user visits ``/`` they must see the landing page within 2 seconds.

.. req:: Save a weekend plan
   :id: REQ-002
   :status: implemented
   :priority: high
   :source: feature plan
   :owner: Trip Planner maintainer
   :tags: planning
   :links: SPEC-002
   :verifies: TEST-003, TEST-004, TEST-012

   The user can fill in a weekend planning form and persist it to SQLite.

.. req:: Start and reuse holiday plans
   :id: REQ-003
   :status: implemented
   :priority: high
   :source: feature plan
   :owner: Trip Planner maintainer
   :tags: holiday-planning; persistence
   :links: SPEC-003
   :verifies: TEST-002, TEST-005, TEST-006, TEST-007, TEST-012, TEST-013

   A user can create a plan from My trips or duplicate an existing one
   from its trip menu. A copy starts with a fresh ID and open dates.

.. req:: Keep trip planning aids searchable and reusable
   :id: REQ-004
   :status: implemented
   :priority: medium
   :source: feature plan
   :owner: Trip Planner maintainer
   :tags: search; checklist; usability
   :links: SPEC-004
   :verifies: TEST-008, TEST-009, TEST-010, TEST-011, TEST-012, TEST-013, TEST-014, TEST-015

   Saved trips, traveller notes, things to do, and shared
   transport/accommodation checklists remain reusable across holiday types and
   discoverable through the search page.

.. uc:: Guided holiday planning hub
   :id: UC-001
   :status: implemented
   :priority: high
   :source: feature plan
   :owner: Trip Planner maintainer
   :tags: holiday-planning; accessibility
   :links: REQ-003, REQ-004
   :verifies: TEST-005, TEST-011, TEST-012, TEST-013, TEST-015

   New trip offers labelled fields for the trip name, type, length, dates,
   family and guests. A day trip only needs a single date.

.. req:: Family trip timeline
   :id: REQ-005
   :status: implemented
   :priority: medium
   :source: feature plan
   :owner: Trip Planner maintainer
   :tags: home; glance; timeline
   :links: SPEC-005
   :verifies: TEST-016, TEST-017

   The home list shows upcoming trips for the selected family and keeps
   past trips in a separate disclosure.

.. uc:: Family trip navigation
   :id: UC-002
   :status: implemented
   :priority: medium
   :source: feature plan
   :owner: Trip Planner maintainer
   :tags: home; accessibility; keyboard
   :links: REQ-005
   :verifies: TEST-017

   Select either family with the mouse or arrow keys. Read the title
   and dates before opening a trip. Return to the selected family on Back.

.. req:: Smart trip workspace
   :id: REQ-006
   :status: implemented
   :priority: high
   :source: user request
   :owner: Trip Planner maintainer
   :tags: smart-trip; bookings; packing; assistant
   :links: SPEC-006
   :verifies: TEST-018, TEST-019, TEST-020

   A user can create one main trip or booking workspace, then manage overview
   details, the person or family member entering the plan, bookings, important
   links, family tasks, budget, documents, packing, daily planning, printable
   trip packs, and assistant suggestions without treating every booking as a
   separate destination.

.. uc:: Smart assisted planning
   :id: UC-003
   :status: implemented
   :priority: high
   :source: user request
   :owner: Trip Planner maintainer
   :tags: smart-trip; usability; assistant
   :links: REQ-006
   :verifies: TEST-019

   The home page separates trip length from trip type. Inside a trip, people
   can add a daily activity, import bookings and choose task and packing
   suggestions from three sections.

.. req:: Family copies on the home page
   :id: REQ-007
   :status: implemented
   :priority: high
   :source: user request
   :owner: Trip Planner maintainer
   :tags: home; household; delete
   :links: SPEC-007
   :verifies: TEST-021

   Each upcoming trip shows only the family it belongs to. Two saved plans may
   share a name so Mario & Esme and Reuben & Vanessa can each keep their own
   copy. Deleting a trip from its own menu requires confirmation.

.. uc:: Choose which saved plans to delete
   :id: UC-004
   :status: implemented
   :priority: medium
   :source: user request
   :owner: Trip Planner maintainer
   :tags: home; delete
   :links: REQ-007
   :verifies: TEST-021

   Open More trip actions and choose Delete Trip. Cancel keeps the trip.
   Confirm removes that trip and returns to the family list.

.. req:: One trip workspace
   :id: REQ-008
   :status: verified
   :priority: high
   :source: family planner redesign
   :owner: Trip Planner maintainer
   :links: SPEC-008, TEST-022

   My trips, search results and legacy saved links must open the same trip
   editor. Itinerary, Bookings and Checklist fit side by side at 320 pixels.
   Editing a group must preserve values in the other groups.

.. uc:: Plan a trip on a phone
   :id: UC-005
   :status: verified
   :priority: high
   :source: family planner redesign
   :owner: Trip Planner maintainer
   :links: REQ-008
   :verifies: TEST-022

   Create a trip, add an activity on a blank date, add a booking and tick a
   packing item. Reopen from search and find all edits. Retry a failed save
   without typing again.

.. req:: Dark mode follows the device
   :id: REQ-009
   :status: implemented
   :priority: medium
   :source: user request
   :owner: Trip Planner maintainer
   :links: SPEC-009, TEST-023

   Every page uses dark colours when the phone, computer or Home Assistant
   browser is set to dark, and light colours otherwise. Text keeps WCAG 2.1 AA
   contrast in both. Printed trip packs are always light.

.. uc:: Read a trip at night
   :id: UC-006
   :status: implemented
   :priority: medium
   :source: user request
   :owner: Trip Planner maintainer
   :links: REQ-009
   :verifies: TEST-023

   Switch the device to dark mode and open My trips and a trip. Pages, cards,
   fields, menus and dialogs are dark; the illustrated banners stay light.
   Print the trip pack and get a white page.
