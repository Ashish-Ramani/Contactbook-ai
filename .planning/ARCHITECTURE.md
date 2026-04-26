# AI Contacts Book — System Architecture

> **Platform Scope (v1):** Android + Web only.
> iOS deferred — CallKit does not allow real-time overlay during calls. iOS can be added in v2 as a read-only companion (no Caller ID feature).

---

## 1. High-Level System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│                                                                 │
│  ┌─────────────────────┐      ┌──────────────────────────────┐  │
│  │   Android App       │      │      Web App (PWA)           │  │
│  │  (React Native /    │      │      (Expo Web /             │  │
│  │   Expo)             │      │       Next.js)               │  │
│  │                     │      │                              │  │
│  │  - Voice Input      │      │  - View / Edit Contacts      │  │
│  │  - Caller ID Overlay│      │  - Timeline Browser          │  │
│  │  - Contact Timeline │      │  - No Caller ID (browser     │  │
│  │  - GPS Auto-tag     │      │    limitation)               │  │
│  └──────────┬──────────┘      └──────────────┬───────────────┘  │
└─────────────┼────────────────────────────────┼─────────────────┘
              │  HTTPS / REST + WebSocket       │
┌─────────────▼────────────────────────────────▼─────────────────┐
│                        API LAYER (Backend)                      │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Node.js + Express (REST API)                │   │
│  │                                                          │   │
│  │  POST /contacts          → Save contact                  │   │
│  │  GET  /contacts          → List all contacts             │   │
│  │  GET  /contacts/:id      → Get single contact + timeline │   │
│  │  POST /contacts/:id/note → Add note to timeline          │   │
│  │  GET  /caller-id/:number → Lookup number for Caller ID   │   │
│  │  POST /ai/parse-voice    → STT + LLM extraction          │   │
│  │  POST /ai/parse-text     → LLM extraction from text      │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────┬───────────────────────────────────────────────────┘
              │
┌─────────────▼───────────────────────────────────────────────────┐
│                      SERVICE LAYER                              │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │  AI Service  │  │  DB Service  │  │  Location Service    │   │
│  │              │  │              │  │                      │   │
│  │  - Whisper   │  │  - Supabase  │  │  - GPS on save       │   │
│  │    (STT)     │  │    (Postgres)│  │  - Reverse geocode   │   │
│  │  - Claude /  │  │  - pgvector  │  │    (city/area label) │   │
│  │    GPT-4     │  │    (future   │  │                      │   │
│  │    (parse)   │  │    semantic  │  │                      │   │
│  │              │  │    search)   │  │                      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Tech Stack Decisions

| Layer | Technology | Why |
|-------|-----------|-----|
| Mobile (Android) | React Native + Expo | Single codebase for Android + Web. Large ecosystem, Expo managed workflow for fast iteration. |
| Web App | Expo Web (same codebase) | Same React Native components compile to web via Expo. Avoids maintaining two separate codebases. |
| Navigation | Expo Router (file-based) | Modern, Next.js-style routing for React Native. Works on web too. |
| State Management | Zustand | Lightweight, no boilerplate. Better than Redux for this app size. |
| Backend API | Node.js + Express | Simple REST API. Fast to build, easy to host. |
| Database | Supabase (PostgreSQL) | Managed Postgres + built-in auth + realtime + storage. Avoids managing infra. |
| Speech-to-Text | OpenAI Whisper API | Best accuracy for conversational/noisy input. |
| LLM Parsing | Anthropic Claude (claude-haiku-4-5) | Fast + cheap for structured extraction. Prompt: extract Name, Number, Reason from raw text. |
| Location | expo-location | GPS coordinates on contact save. |
| Reverse Geocoding | OpenCage / Google Geocoding | Convert GPS coords → "Mumbai, India" label for display. |
| Caller ID (Android) | Android Overlay Permission + Foreground Service | Requires SYSTEM_ALERT_WINDOW + READ_PHONE_STATE + foreground service to show overlay on incoming call. |
| Auth | Supabase Auth (email/Google OAuth) | Built-in, handles JWT, session management. |
| Styling | NativeWind (Tailwind for React Native) | Consistent design system across mobile + web. |
| Testing | Jest + React Native Testing Library | Unit + integration tests. |

---

## 3. Data Models

### Contact
```typescript
interface Contact {
  id: string;                  // UUID
  user_id: string;             // FK → auth.users
  name: string;                // "John Doe"
  phone_number: string;        // E.164 format: "+15551234567"
  reason: string;              // "Met at TechConf 2026, works at Google"
  avatar_url?: string;         // Optional profile photo
  tags?: string[];             // ["work", "conference", "vendor"]
  created_at: string;          // ISO 8601
  updated_at: string;          // ISO 8601
  save_location?: SaveLocation;
}
```

### SaveLocation
```typescript
interface SaveLocation {
  latitude: number;
  longitude: number;
  label: string;               // "Mumbai, Maharashtra" (reverse geocoded)
}
```

### TimelineNote
```typescript
interface TimelineNote {
  id: string;                  // UUID
  contact_id: string;          // FK → contacts
  user_id: string;             // FK → auth.users
  note: string;                // "Called to follow up on proposal"
  note_type: "auto" | "manual" | "call_log";
  created_at: string;          // ISO 8601 — this IS the timeline timestamp
  location?: SaveLocation;
}
```

### AIParseResult
```typescript
interface AIParseResult {
  name: string | null;
  phone_number: string | null;
  reason: string | null;
  confidence: "high" | "medium" | "low";
  raw_transcript?: string;     // Original voice transcript for debugging
}
```

---

## 4. AI Pipeline — Voice → Saved Contact

```
User taps mic → speaks: "Save John mobile 9876543210 met at airport"
      │
      ▼
[1] RECORD AUDIO
    expo-av records audio → local .m4a file

      │
      ▼
[2] SPEECH-TO-TEXT (Whisper)
    POST audio file → OpenAI Whisper API
    Returns: "Save John mobile 9876543210 met at airport"

      │
      ▼
[3] LLM EXTRACTION (Claude Haiku)
    System prompt: "Extract name, phone number, and reason from this text.
                    Return JSON: { name, phone_number, reason }
                    phone_number must be digits only.
                    reason is everything that explains who this person is."
    Input: "Save John mobile 9876543210 met at airport"
    Returns: { name: "John", phone_number: "9876543210", reason: "Met at airport" }

      │
      ▼
[4] CONFIRMATION UI
    Show card: "John | +91 9876543210 | Met at airport"
    User: [Confirm] or [Edit] or [Retry]

      │
      ▼
[5] GPS TAG (parallel with step 2-3)
    expo-location.getCurrentPositionAsync()
    → POST to reverse geocode API
    → "Mumbai, Maharashtra"

      │
      ▼
[6] SAVE TO DATABASE
    POST /contacts → Supabase
    { name, phone_number, reason, save_location, created_at }

      │
      ▼
[7] CONFIRMATION
    Show success toast: "John saved · Mumbai"
```

---

## 5. Caller ID Flow (Android Only)

```
Incoming call from +91 9876543210
      │
      ▼
[1] Android Telecom Framework detects incoming call
    Foreground Service (CallDetectionService) is listening via
    PhoneStateListener / TelecomManager

      │
      ▼
[2] LOOKUP (local-first)
    Query local SQLite cache for phone_number
    If found → use cached data (no network needed)
    If not found → GET /caller-id/:number from backend

      │
      ▼
[3] OVERLAY RENDER
    If contact found:
      Show overlay window (SYSTEM_ALERT_WINDOW permission)
      Display: Name + Reason + Last note + Save location
    If not found:
      Show: "Unknown number — tap to save"

      │
      ▼
[4] USER ACTION (optional, from overlay)
    [Save This Number] → opens quick-save sheet
    [Add Note] → opens note input
    [Dismiss] → hides overlay
```

---

## 6. Database Schema (Supabase / PostgreSQL)

```sql
-- Users (managed by Supabase Auth)
-- auth.users table is auto-created

-- Contacts
CREATE TABLE contacts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  phone_number  TEXT NOT NULL,                    -- E.164 format
  reason        TEXT,
  avatar_url    TEXT,
  tags          TEXT[],
  lat           DOUBLE PRECISION,
  lng           DOUBLE PRECISION,
  location_label TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, phone_number)                   -- One contact per number per user
);

-- Timeline Notes
CREATE TABLE timeline_notes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id    UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note          TEXT NOT NULL,
  note_type     TEXT DEFAULT 'manual' CHECK (note_type IN ('auto', 'manual', 'call_log')),
  lat           DOUBLE PRECISION,
  lng           DOUBLE PRECISION,
  location_label TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) — Users can only see their own data
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_contacts" ON contacts
  FOR ALL USING (auth.uid() = user_id);

ALTER TABLE timeline_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_own_notes" ON timeline_notes
  FOR ALL USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_contacts_user_id ON contacts(user_id);
CREATE INDEX idx_contacts_phone ON contacts(user_id, phone_number);
CREATE INDEX idx_timeline_contact_id ON timeline_notes(contact_id);
CREATE INDEX idx_timeline_created_at ON timeline_notes(contact_id, created_at DESC);
```

---

## 7. API Endpoints Reference

### Contacts
| Method | Endpoint | Body / Params | Response | Description |
|--------|----------|--------------|----------|-------------|
| GET | `/contacts` | `?search=&page=&limit=` | `Contact[]` | List all user's contacts, paginated |
| POST | `/contacts` | `{ name, phone_number, reason, lat, lng }` | `Contact` | Create new contact |
| GET | `/contacts/:id` | — | `Contact + TimelineNote[]` | Get contact with full timeline |
| PATCH | `/contacts/:id` | `{ name?, reason?, tags? }` | `Contact` | Update contact fields |
| DELETE | `/contacts/:id` | — | `204` | Delete contact |
| GET | `/caller-id/:number` | — | `Contact \| null` | Lookup by phone number (for Caller ID) |

### Timeline
| Method | Endpoint | Body | Response | Description |
|--------|----------|------|----------|-------------|
| POST | `/contacts/:id/notes` | `{ note, note_type?, lat?, lng? }` | `TimelineNote` | Add note to timeline |
| DELETE | `/contacts/:id/notes/:noteId` | — | `204` | Delete a note |

### AI
| Method | Endpoint | Body | Response | Description |
|--------|----------|------|----------|-------------|
| POST | `/ai/parse-voice` | `FormData: { audio: File }` | `AIParseResult` | STT + LLM parse |
| POST | `/ai/parse-text` | `{ text: string }` | `AIParseResult` | LLM parse from raw text |

---

## 8. Error Handling Strategy

| Failure Point | Behavior |
|--------------|----------|
| Microphone permission denied | Show permission rationale dialog → deep link to Settings |
| Whisper STT fails / network error | Fall back to manual text input. Show error toast. |
| LLM parsing returns null fields | Show confirmation screen with empty fields — user fills manually |
| GPS unavailable | Save without location. Location field shows "Location unavailable" |
| Reverse geocode fails | Store raw lat/lng only. Display as "Saved near [lat, lng]" |
| Caller ID lookup fails (network) | Show overlay with just the raw number — no crash |
| Supabase write fails | Queue locally (AsyncStorage), retry on next app foreground |
| Auth token expired | Auto-refresh via Supabase client SDK. If refresh fails, redirect to login |

---

## 9. Security Considerations

- All API routes require valid Supabase JWT in `Authorization: Bearer <token>` header
- Row Level Security on all tables — backend is defense-in-depth, DB is the real gate
- Phone numbers stored in E.164 format, normalized on input
- Audio files sent to Whisper are NOT stored — in-memory only
- GPS coordinates stored only when user explicitly saves a contact (not background tracking)
- Overlay permission (SYSTEM_ALERT_WINDOW) explained clearly in onboarding
- No contact data shared with third parties — AI calls are made server-side (keys never in client)

---

*Last updated: 2026-04-25*
