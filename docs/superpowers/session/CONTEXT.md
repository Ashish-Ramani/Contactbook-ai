# AI Contacts Book — Active Session Context

> **Purpose:** This file is the single source of truth for the current work session.
> When token context resets or a new session starts, READ THIS FILE FIRST.
> It tells you exactly where we are, what's decided, and what the next action is.

---

## Current Phase

**PHASE 1 COMPLETE — READY FOR PHASE 2**

Phase 1 branch `feature/phase-1-foundation` pushed to GitHub.  
PR open at: https://github.com/Ashish-Ramani/Contactbook-ai/pull/new/feature/phase-1-foundation

**Next action:** Merge Phase 1 PR, then write + execute Phase 2 — UI Screens (Stitch MCP).

---

## What We're Building

**App name:** AI Contacts Book  
**Type:** Personal AI CRM + Smart Caller ID  
**Platform v1:** Android + Web only (iOS deferred — CallKit blocks real-time overlay)

**Core problem:** People save numbers without context, then forget who a contact is when they call back.  
**Core solution:** Voice-first contact saving that auto-captures Name, Number, Reason + GPS location. Surfaces context during incoming calls via Android overlay.

---

## Locked Decisions (Do Not Re-Ask)

| Decision | Choice |
|----------|--------|
| Platform | Android + Web (iOS v2) |
| Framework | React Native + Expo + Expo Router |
| State management | Zustand |
| Backend | Node.js + Express |
| Database + Auth | Supabase (Postgres + RLS) |
| STT | OpenAI Whisper API |
| LLM parsing | Anthropic Claude Haiku |
| Styling | NativeWind (Tailwind for RN) |
| Testing | Jest + React Native Testing Library |

---

## Clarifying Questions — Status

| # | Question | Answer |
|---|----------|--------|
| 1 | Visual companion | ACCEPTED |
| 2 | Contacts list style | **C — Mixed** (compact list, tap to expand inline card) |
| 3 | Voice input entry point | **All three** — FAB over list + dedicated tab + top bar icon |
| 4 | Caller ID overlay style | **A+C** — Notification bubble by default, tappable to expand to full card |
| 5 | Auth | **C — Both** email/password + Google OAuth |
| 6 | Offline support | **B — Full offline** (create/edit/delete offline, sync on reconnect with conflict resolution) |
| 7 | Contact import on first launch | **C — Both** (onboarding choice: start fresh OR import from phone contacts) |
| 8 | Permissions onboarding | **A — All upfront** (onboarding screens explain + request all 4 permissions before app entry) |

---

## Design Decisions Made So Far

*(none yet — filling as brainstorming progresses)*

---

## Open Questions (still to ask)

1. What does the main contacts list look like — card style or compact list?
2. Voice input entry point — floating FAB button or dedicated tab?
3. Onboarding flow — how many screens, what permissions upfront?
4. Caller ID overlay style — full card or compact banner?
5. Auth — email/password only, or Google OAuth too?
6. Offline support depth — view only, or full create/edit offline?
7. Contact import — start fresh, or import from phone contacts?

---

## Spec Document Location

`docs/superpowers/specs/2026-04-26-ai-contacts-book-design.md`  
**Status:** Written and self-reviewed. Awaiting user approval before writing-plans.

---

## Implementation Plan Location

`docs/superpowers/plans/2026-04-26-phase-1-foundation.md` — **COMPLETE ✓**  
Phase 2 plan: `docs/superpowers/plans/2026-04-26-phase-2-ui-screens.md` — not yet written  
Phases 3–8 plans will be written after each previous phase ships.

---

## Planning Docs (always available)

- `.planning/PROJECT.md` — app vision, requirements, decisions
- `.planning/ARCHITECTURE.md` — system design, data models, API spec
- `.planning/STRUCTURE.md` — full folder/file map
- `.planning/STANDARDS.md` — coding standards

---

## How to Resume

1. Read this file (`docs/superpowers/session/CONTEXT.md`)
2. Read `.planning/PROJECT.md` for full requirements
3. Read `.planning/ARCHITECTURE.md` for tech decisions
4. Continue from **Current Phase** above
5. Update this file after every significant decision or phase change

---

## Session Log

| Date | Event |
|------|-------|
| 2026-04-25 | Session started. All planning docs created. Brainstorming phase begun. Visual companion accepted. |
| 2026-04-26 | All 7 clarifying questions answered. All 6 design sections approved. Spec written + self-reviewed. Awaiting user review. |
| 2026-04-26 | Phase 1 plan written (10 tasks). Executed via subagent-driven-development. All 10 tasks complete, 4/4 tests passing. Branch pushed to GitHub. |

---

*Update this file after every answered question, design decision, or phase transition.*
