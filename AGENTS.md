# Trip Planner — Agent Entry Point

This project lives in the shared tool-independent workspace `C:\Airsai\` and may be worked on by **Antigravity**, **Cursor**, **Claude Code**, or any other AI agent (one tool at a time).

Do **not** duplicate rule text into this file. Authoritative rules live in `.agents/rules/` and `.cursor/rules/`.

## Where Each Tool Loads Rules

| Tool | Rule files |
|---|---|
| **Antigravity** | `.agents/rules/*.md` + global `mario-standards` plugin (`ask-three-questions`, `professional-documents`, `always-commit-and-push`) |
| **Cursor** | `.cursor/rules/*.mdc` (full parity with `.agents/rules/` plus the 3 global habits) and this `AGENTS.md` |
| **Claude Code** | `CLAUDE.md` (imports `.agents/rules/*.md` and the 3 global `.cursor/rules/*.mdc` files) |

## Project Rules

- `.agents/rules/home-assistant.md` / `.cursor/rules/home-assistant.mdc`
- `.agents/rules/project-standards.md` / `.cursor/rules/project-standards.mdc`
- `.agents/rules/trip-planning-documents.md` / `.cursor/rules/trip-planning-documents.mdc`

## Rule Parity Check

After editing any rule file in `.agents/rules/` or `.cursor/rules/`, keep both copies identical in body and run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\Airsai\check-all-agent-rules.ps1 -ProjectName "Trip Planner"
```
