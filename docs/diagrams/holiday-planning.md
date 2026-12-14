# Family trip planning

```{mermaid}
sequenceDiagram
  actor User
  participant Browser
  participant Flask
  participant SQLite
  User->>Browser: Select a family or search
  Browser->>Flask: GET / or /search
  Flask->>SQLite: Read saved plans
  Flask-->>Browser: Trip links, dates and countdowns
  alt Create a new trip or duplicate one
    Browser->>Flask: POST /smart-trip/new or /trip/kind/id/duplicate
    Flask->>SQLite: Save a new trip ID
    Flask-->>Browser: Redirect to workspace
  else Open a trip
    Browser->>Flask: Follow direct link or legacy redirect
  end
  Flask-->>Browser: Itinerary, Bookings, Checklist
  User->>Browser: Change a field
  Browser->>Flask: POST changed groups with CSRF token
  Flask->>SQLite: Merge submitted groups into saved plan
  Flask-->>Browser: Updated summary, timeline and suggestions
  Browser-->>User: Show save status
```

See :need:`REQ-008`, :need:`SPEC-008` and :need:`ADR-0003`.
