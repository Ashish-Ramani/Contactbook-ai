# AI Contacts Book

## What This Is

A Personal AI CRM and Smart Caller ID application for **Android and Web** (v1). It allows users to easily save phone numbers via voice or text, automatically extracting and saving contextual information (location, time, reason) to solve the problem of forgetting who a contact is or why they were saved.

> **iOS deferred to v2.** Apple's CallKit does not allow real-time call overlays (the core Caller ID feature). iOS may be added as a read-only companion app in a future version.

## Core Value

Frictionless contact saving with automatic context capture, ensuring users never forget who a person is when they interact with them later or receive a call.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Multi-modal input for adding contacts (Voice-first, text parsing, context-aware auto-guessing).
- [ ] Automated extraction of Name, Number, and "Reason" from voice/text inputs.
- [ ] Automatic tagging of Date, Time, and GPS Location when saving a contact.
- [ ] Chronological timeline of incremental notes for each contact (CRM style).
- [ ] Smart Caller ID popup (Truecaller style) showing the contact's name and recent notes during an incoming call.
- [ ] Cross-platform architecture supporting iOS, Android, and Web App.

### Out of Scope

- General Social Networking Features — This is a personal CRM utility, not a social network.
- iOS Caller ID overlay — Apple's CallKit does not permit real-time third-party overlays during calls. Deferred to v2.
- Background GPS tracking — GPS is captured only at the moment a contact is saved (on-demand). No continuous location tracking.

## Context

- The core problem is having too many numbers in the contact book and forgetting the context of interactions.
- Users want to solve this by making the input as fast as possible (voice) and relying on the app to surface context right when it's needed (incoming calls).
- Expected stack: Likely React Native/Expo for cross-platform support with AI integrations (STT, LLM parsing).

## Constraints

- **Cross-Platform**: Must support iOS, Android, and Web — use a unified framework.
- **Privacy & Permissions**: Requires Contacts, Microphone, Location, and Call Overlay permissions (especially on Android for the Caller ID popup; iOS has CallKit limitations to consider).

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use React Native / Expo | Allows simultaneous delivery to Android and Web with one codebase. | Confirmed |
| Android + Web only for v1 | iOS CallKit blocks real-time Caller ID overlay — the core differentiator. iOS added in v2 as read-only app. | Confirmed |
| Supabase for database + auth | Managed Postgres + built-in auth + RLS = no infra to manage. | Confirmed |
| Claude Haiku for LLM parsing | Fast and cheap for structured JSON extraction. AI keys stay server-side. | Confirmed |
| OpenAI Whisper for STT | Best accuracy for noisy/conversational speech input. | Confirmed |
| Zustand for state management | Lightweight, no boilerplate. Right size for this app. | Confirmed |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-25 — platform scope locked, architecture and structure docs created*
