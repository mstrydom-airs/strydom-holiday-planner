---
trigger: always_on
description: Keep this repo and the Home Assistant planner on one trip database
---

# Travel Hub and Home Assistant

This repo is the single copy of the planner. Home Assistant shows that copy
from `/config/trip_planner` on `192.168.1.144`:
`http://192.168.1.144:8123/travel-hub/`.

`travel_hub.db` in this repo is the only trip list. Do not keep a second list
in a Home Assistant calendar, automation, or YAML file.

After every finished update to the planner, including trips, run this and
wait until it prints that Travel Hub on Home Assistant matches this repo:

```text
python scripts/sync_ha_planner.py
```

Do not finish the task while that command has failed. A later retry is still
required. The command reads trips from the NUC into this database, copies this
repo's planner and database to the NUC, and restarts Travel Hub through Home
Assistant. A newer save on the NUC updates the matching trip here. A trip
removed here is removed on the NUC at the next sync.

A Cursor `stop` hook also runs `python scripts/sync_ha_planner.py --if-stale`
when an agent turn ends. That hook is a backup. Confirm the sync succeeded.

A trip shows on a family calendar feed only when its saved traveler names
include that family.
