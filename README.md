# Strydom Travel Hub

A small Flask web app to plan weekends, long weekends, and extended trips with dates, accommodation, transport, activities, planner text, and notes.

## Trip-planning source documents

Private itineraries, confirmations, screenshots, and planning documents are
kept locally under `Trip Planning/MarioEsme/` or
`Trip Planning/ReubenVanessa/`. These files are not committed to Git or copied
to Home Assistant.

When a source is added or revised, its useful details are written into
`travel_hub.db`, then `python scripts/sync_ha_planner.py` updates the planner on
the NUC. This keeps the repository useful for both planning a trip and viewing
the finished plan in Travel Hub.

## Run locally (terminal)

1. **Install Python 3** from [python.org](https://www.python.org/downloads/) if you do not have it. On Windows, tick **“Add python.exe to PATH”** during setup.

2. **Open a terminal** (PowerShell or Command Prompt) and go to this folder:

   ```text
   cd "c:\Cursor Files\Robot Arm\Trip Planner"
   ```

3. **Create a virtual environment** (recommended):

   ```text
   python -m venv .venv
   .venv\Scripts\activate
   ```

4. **Install dependencies**:

   ```text
   pip install -r requirements.txt
   ```

5. **Start the app**:

   ```text
   python app.py
   ```

6. **Open a browser** to [http://127.0.0.1:5000](http://127.0.0.1:5000).

Press `Ctrl+C` in the terminal to stop the server.

## Using the planner

Choose a family under **My trips**. Open any trip or use **New trip**.
The header search also finds places, activities, people and references.

- **Itinerary** shows the daily plan. Add an activity or edit trip notes.
- **Bookings** imports confirmations, records links and totals costs by currency.
- **Checklist** keeps tasks and packing together. Add suggestions as needed.

Changes save automatically to SQLite. The trip menu contains print, duplicate
and delete. Shared transport lists use the browser session.

### Appearance and printing

Travel Hub follows the colour preference reported by your browser, including
when you open it in Home Assistant. Change the device or browser appearance
to switch between light and dark mode. The illustrated banners stay light
so the text remains readable against the sky.

Choose **Print trip** from the trip menu for a white page with dark text
in either mode.
