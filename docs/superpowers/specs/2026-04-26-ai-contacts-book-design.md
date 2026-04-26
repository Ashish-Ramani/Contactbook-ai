# AI Contacts Book — Design Spec

**Date:** 2026-04-26  
**Status:** Approved — ready for implementation planning  
**Author:** Ashish Ramani  

---

## 1. Problem & Goal

People save phone numbers without context and later forget who a contact is or why they were saved. The moment of need — an incoming call from an unknown-but-saved number — is exactly when this context is missing.

**Goal:** Build a personal AI CRM that makes saving contacts frictionless (voice-first, sub-10-second save) and surfaces context automatically at the right moment (incoming call overlay).

---

## 2. Platform Scope

| Platform | v1 | Notes |
|----------|----|-------|
| Android | ✅ | Full feature set including Caller ID overlay |
| Web (PWA) | ✅ | All features except Caller ID (browser limitation) |
| iOS | ❌ | Deferred to v2 — CallKit blocks real-time overlays |

---

## 3. Tech Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Monorepo | Turborepo | Single repo, parallel builds, shared packages |
| Mobile + Web | React Native + Expo (Expo Router) | One codebase compiles to Android APK + Web PWA |
| UI Design | Google Stitch MCP → react-components skill | AI-generated screens with consistent Design DNA |
| Styling | NativeWind (Tailwind for RN) | Consistent design tokens across mobile + web |
| State | Zustand | Lightweight, no boilerplate |
| Local DB | expo-sqlite | Primary data store, works 100% offline |
| Cloud DB + Auth | Supabase (Postgres + RLS) | Sync target, auth, backup, multi-device |
| Backend API | Node.js + Express | REST API, AI calls server-side |
| STT | OpenAI Whisper API | Best accuracy for noisy/conversational speech |
| LLM Parsing | Anthropic Claude Haiku | Fast structured JSON extraction |
| Location | expo-location + OpenCage | GPS on save → reverse geocoded label |
| Testing | Jest + React Native Testing Library | Unit + integration |

---

## 4. Repository Structure

```
contactsbook-ai/                  ← Turborepo root
├── apps/
│   ├── mobile/                   ← Expo app (Android + Web)
│   └── backend/                  ← Node.js + Express API
├── packages/
│   └── shared/                   ← Shared TypeScript types
├── docs/
│   └── superpowers/
│       ├── specs/                ← Design specs (this file)
│       ├── plans/                ← Implementation plans
│       └── session/CONTEXT.md   ← Session continuity doc
├── .planning/                    ← Architecture, structure, standards
├── turbo.json
└── package.json
```

---

## 5. Data Models

### Contact
```typescript
interface Contact {
  id: string;               // UUID
  user_id: string;          // FK → auth.users
  name: string;
  phone_number: string;     // E.164 format: "+919876543210"
  reason: string;           // "Met at client office, works at Tata"
  avatar_url?: string;
  tags?: string[];          // ["work", "vendor"]
  lat?: number;
  lng?: number;
  location_label?: string;  // "Mumbai, Maharashtra"
  sync_status: "synced" | "pending_push" | "pending_delete";
  created_at: string;       // ISO 8601
  updated_at: string;       // ISO 8601
  device_id: string;        // last writing device
}
```

### TimelineNote
```typescript
interface TimelineNote {
  id: string;
  contact_id: string;
  user_id: string;
  note: string;
  note_type: "auto" | "manual" | "call_log";
  lat?: number;
  lng?: number;
  location_label?: string;
  sync_status: "synced" | "pending_push" | "pending_delete";
  created_at: string;
  device_id: string;
}
```

### AIParseResult
```typescript
interface AIParseResult {
  name: string | null;
  phone_number: string | null;
  reason: string | null;
  confidence: "high" | "medium" | "low";
  raw_transcript?: string;
}
```

---

## 6. Screen Flow & Navigation

### Bottom Tab Bar
```
[ Contacts ]  [ + Add ]  [ Search ]
```

### Full Screen Map
```
Onboarding (first launch only)
  → Screen 1: Welcome
  → Screen 2: Login / Signup (email+password OR Google OAuth)
  → Screen 3: Microphone permission
  → Screen 4: Location permission
  → Screen 5: Contacts permission
  → Screen 6: Phone State permission (Caller ID)
  → Screen 7: Import choice (Fresh start / Import from phone)
  → Screen 8: Ready → enters app

Main App
  ├── Contacts tab (default)
  │     ├── Compact contact rows
  │     ├── Tap row → expands inline card
  │     │     └── "View Full" → Contact Detail screen
  │     └── FAB mic button (floating, always visible)
  │
  ├── + Add tab
  │     ├── VoiceInputSheet (bottom sheet)
  │     │     ├── Hold mic → record → AI parse → ParseConfirmCard
  │     │     └── Tap keyboard → text input → AI parse → ParseConfirmCard
  │     └── ParseConfirmCard
  │           ├── [Confirm] → save → toast → close sheet
  │           ├── [Edit] → inline edit → confirm → save
  │           └── [Retry ↺] → back to recording
  │
  ├── Search tab
  │     └── Full-text search (name, number, reason, notes)
  │           └── Result tap → Contact Detail screen
  │
  └── Contact Detail screen
        ├── Contact info (name, number, reason, tags, location)
        ├── Chronological timeline of notes
        ├── Add note input (inline)
        └── Edit / Delete actions

Android Caller ID (background service)
  → Incoming call detected
  → SQLite lookup by phone number
  → Notification bubble: "Rahul — Met at client office"
  → Tap bubble → Full card overlay:
        Name + Reason + Last note + Save location
        [Add Note]  [Save Unknown]  [Dismiss]
```

---

## 7. Voice Input Pipeline

```
User triggers VoiceInputSheet (FAB / tab / top-bar icon)
      │
      ├── GPS fetch starts silently in background
      │
      ▼
Hold mic button → expo-av records audio → .m4a file
      │
      ▼
POST audio → backend /ai/parse-voice
      ├── Whisper STT → transcript text
      └── Claude Haiku → { name, phone_number, reason }
      │
      ▼
ParseConfirmCard displayed
  ┌──────────────────────────────┐
  │ 👤 Rahul                     │
  │ 📞 +91 98765 43210           │
  │ 💬 Met at client office      │
  │ 📍 Mumbai, Maharashtra       │
  │  [Confirm ✓] [Edit ✎] [↺]   │
  └──────────────────────────────┘
      │
      ▼
Confirm → save to SQLite (sync_status: pending_push)
       → sync to Supabase when online
       → success toast "Rahul saved · Mumbai"
```

### Fallback Chain
| Failure | Response |
|---------|----------|
| Mic permission denied | Deep link to Android Settings with explanation |
| Network down on save | Save to SQLite as `pending_push`, toast "Saved offline" |
| Whisper fails | Show text input pre-filled with partial capture |
| Claude returns nulls | Show empty ParseConfirmCard — user fills manually |

---

## 8. Caller ID System (Android)

### Architecture
- `CallerIDForegroundService` starts on app boot if `READ_PHONE_STATE` granted
- Registers `PhoneStateListener` — fires on `CALL_STATE_RINGING`
- Lookup hits **SQLite only** — zero network dependency
- Renders overlay via `SYSTEM_ALERT_WINDOW`
- Auto-dismisses on `CALL_STATE_IDLE`

### Display Flow
```
Notification bubble (non-intrusive)
  "📞 Rahul — Met at client office"
        │
        └── Tap → Full card overlay
              ┌──────────────────────────────────┐
              │  📞 INCOMING CALL                │
              │  👤 Rahul                        │
              │  Met at client office            │
              │  📍 Saved in Mumbai              │
              │  Last note: "Follow up" · 2d ago │
              │  [Add Note]  [Save]  [Dismiss]   │
              └──────────────────────────────────┘
```

### Required Android Permissions
- `READ_PHONE_STATE`
- `SYSTEM_ALERT_WINDOW`
- `FOREGROUND_SERVICE`

---

## 9. Offline Sync Strategy

### Principle: SQLite-first
All reads and writes hit SQLite. The app is fully functional with zero network. Supabase is a background sync target only.

### Sync Fields on Every Row
```typescript
sync_status: "synced" | "pending_push" | "pending_delete"
updated_at:  string   // ISO 8601 — conflict resolution key
device_id:   string   // last writing device
```

### Sync Triggers
- App comes to foreground
- Network reconnects (NetInfo listener)
- Every 5 minutes while app is open and online

### Conflict Resolution
Last-write-wins by `updated_at`. Correct for a single-user personal app.

### Offline Capability Matrix
| Feature | Offline behaviour |
|---------|-------------------|
| View contacts | Full (SQLite) |
| Add contact | Works — `pending_push` |
| Edit contact | Works — `pending_push` |
| Delete contact | Works — `pending_delete` |
| Caller ID lookup | Works (SQLite, no network) |
| Add timeline note | Works — `pending_push` |
| Import phone contacts | Works — saved to SQLite |
| Login / Signup | Requires network (one-time) |

---

## 10. Onboarding Flow

Shown once. `AsyncStorage` key `onboarding_complete` gates re-entry.

| Screen | Content | Action |
|--------|---------|--------|
| 1 — Welcome | App name, tagline, value prop | [Get Started] |
| 2 — Auth | Email/password + Google OAuth | Login or Signup |
| 3 — Microphone | Icon + "To save contacts by voice" | [Allow] / [Skip] |
| 4 — Location | Icon + "To tag where you met someone" | [Allow] / [Skip] |
| 5 — Contacts | Icon + "To import existing contacts" | [Allow] / [Skip] |
| 6 — Phone State | Icon + "To show who's calling" | [Allow] / [Skip] |
| 7 — Import | Fresh start OR import from phone | Pick one |
| 8 — Ready | "You're all set." | [Open App] |

- "Skip" on any permission is allowed — features degrade gracefully
- Import (if chosen) runs in background — user enters app immediately

---

## 11. UI Generation Strategy (Stitch MCP)

**Step 1 — Generate first screen (Contacts list)**
```
generate_screen_from_text: "AI contacts app home screen. 
Compact contact list. Each row: avatar initial, name, short reason tag. 
Tap row expands inline to show full reason, location, last note, 
and action buttons. Floating mic FAB bottom right. Dark/light mode."
```

**Step 2 — Extract Design DNA**
```
extract_design_context: from generated Contacts screen
→ saves to .stitch/DESIGN.md
```

**Step 3 — Generate remaining 9 screens using Design DNA**
Each screen generated with context injected → visual consistency guaranteed.

**Step 4 — Convert to React components**
```
react-components skill → converts each Stitch HTML screen → React components
```

**Step 5 — Adapt to React Native**
Replace HTML/web primitives with React Native equivalents:
- `div` → `View`
- `p` / `span` → `Text`  
- `button` → `Pressable`
- CSS → NativeWind classes

---

## 12. API Endpoints

### Contacts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/contacts` | List all (paginated, searchable) |
| POST | `/contacts` | Create contact |
| GET | `/contacts/:id` | Get contact + timeline |
| PATCH | `/contacts/:id` | Update contact |
| DELETE | `/contacts/:id` | Delete contact |
| GET | `/caller-id/:number` | Lookup by phone (Caller ID) |

### Timeline
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/contacts/:id/notes` | Add note |
| DELETE | `/contacts/:id/notes/:noteId` | Delete note |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ai/parse-voice` | Audio → STT → LLM → AIParseResult |
| POST | `/ai/parse-text` | Text → LLM → AIParseResult |

All routes require `Authorization: Bearer <supabase-jwt>` header.

---

## 13. Error Handling

| Point | Behaviour |
|-------|-----------|
| Mic permission denied | Explain → deep link Settings |
| Network down on save | Queue locally, toast "Saved offline" |
| Whisper STT fails | Fall back to text input |
| Claude parse returns nulls | Show empty confirm card |
| GPS unavailable | Save without location |
| Reverse geocode fails | Store raw lat/lng only |
| Caller ID network fail | SQLite lookup only, no crash |
| Supabase write fails | Already in SQLite, retry on reconnect |
| Auth token expired | Auto-refresh; if fails → redirect login |

---

## 14. Security

- All API routes gated by Supabase JWT
- Row Level Security on all DB tables (users own their data)
- Phone numbers normalised to E.164 on input
- Audio files not stored — in-memory Whisper call only
- GPS captured on-demand only (never background)
- AI API keys server-side only — never in client bundle
- `SYSTEM_ALERT_WINDOW` explained to user before request

---

## 15. Build Phases (High Level)

| Phase | What ships |
|-------|-----------|
| 1 — Foundation | Monorepo setup, Supabase schema, shared types, auth |
| 2 — UI Screens | Stitch MCP generates 10 screens (Login, Onboarding ×6, Contacts list, Add contact, ParseConfirmCard, Contact detail, Search, Settings, Caller ID overlay) → React Native adaptation |
| 3 — Contacts CRUD | List, detail, create (manual), edit, delete, SQLite + sync |
| 4 — Voice Input | Recording, Whisper STT, Claude parse, confirm card, save |
| 5 — Caller ID | ForegroundService, PhoneStateListener, overlay |
| 6 — Offline Sync | syncEngine.ts, conflict resolution, NetInfo triggers |
| 7 — Onboarding | 8-screen flow, permission requests, import from phone |
| 8 — Polish + Testing | Error states, edge cases, unit + integration tests |

---

*Spec written: 2026-04-26*  
*All sections approved by Ashish Ramani before writing.*
