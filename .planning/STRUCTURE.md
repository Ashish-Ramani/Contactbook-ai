# AI Contacts Book — Complete File & Folder Structure

> Every folder and file is listed with its purpose.
> A senior developer reading this should know exactly where to go for any feature.

---

## Repository Root Layout

```
contactsbook-ai/
│
├── .planning/                  ← Project planning docs (not shipped)
│   ├── PROJECT.md              ← App vision, requirements, decisions
│   ├── ARCHITECTURE.md         ← System design, data models, API spec
│   ├── STRUCTURE.md            ← This file — folder/file map
│   └── STANDARDS.md            ← Coding standards and conventions
│
├── apps/
│   ├── mobile/                 ← React Native + Expo (Android + Web)
│   └── backend/                ← Node.js + Express API server
│
├── packages/
│   └── shared/                 ← TypeScript types shared between apps
│
├── .gitignore
├── package.json                ← Root workspace (npm workspaces or Turborepo)
├── turbo.json                  ← (if using Turborepo) monorepo task config
└── README.md                   ← Quick start guide
```

---

## Mobile App — `apps/mobile/`

```
apps/mobile/
│
├── app/                        ← Expo Router screens (file = route)
│   ├── (auth)/                 ← Auth route group (not shown in URL)
│   │   ├── _layout.tsx         ← Auth stack layout (no tab bar)
│   │   ├── login.tsx           ← Login screen (email + Google)
│   │   └── signup.tsx          ← Signup screen
│   │
│   ├── (tabs)/                 ← Main app tab group
│   │   ├── _layout.tsx         ← Tab bar layout (Contacts, Search, Settings)
│   │   ├── index.tsx           ← Tab 1: Contacts list (home)
│   │   ├── search.tsx          ← Tab 2: Search contacts
│   │   └── settings.tsx        ← Tab 3: User settings / account
│   │
│   ├── contacts/
│   │   ├── [id].tsx            ← Contact detail screen (timeline view)
│   │   └── new.tsx             ← Manual new contact form
│   │
│   ├── _layout.tsx             ← Root layout (auth gate, providers)
│   └── +not-found.tsx          ← 404 fallback screen
│
├── src/
│   │
│   ├── components/             ← Reusable UI components
│   │   ├── ui/                 ← Primitive design system components
│   │   │   ├── Button.tsx      ← Standard button (primary/secondary/ghost)
│   │   │   ├── Input.tsx       ← Text input with label + error state
│   │   │   ├── Card.tsx        ← Rounded card container
│   │   │   ├── Avatar.tsx      ← Circular avatar (initials fallback)
│   │   │   ├── Badge.tsx       ← Tag/label pill
│   │   │   ├── Toast.tsx       ← Temporary notification message
│   │   │   ├── Modal.tsx       ← Bottom sheet modal wrapper
│   │   │   ├── Spinner.tsx     ← Loading indicator
│   │   │   └── index.ts        ← Re-exports all UI components
│   │   │
│   │   ├── contacts/           ← Contact-specific components
│   │   │   ├── ContactCard.tsx         ← Single contact row in list
│   │   │   ├── ContactList.tsx         ← FlatList of ContactCards
│   │   │   ├── ContactSearchBar.tsx    ← Search input with debounce
│   │   │   ├── TimelineNote.tsx        ← Single timeline entry (note + timestamp + location)
│   │   │   ├── TimelineList.tsx        ← Scrollable list of TimelineNotes
│   │   │   └── TagChip.tsx             ← Removable tag chip for contact tags
│   │   │
│   │   ├── voice/              ← Voice input components
│   │   │   ├── VoiceInputButton.tsx    ← Mic FAB button (hold to record)
│   │   │   ├── VoiceRecordingModal.tsx ← Fullscreen recording UI with waveform
│   │   │   └── ParseConfirmCard.tsx    ← AI result confirmation card
│   │   │
│   │   └── caller-id/          ← Caller ID overlay components (Android only)
│   │       └── CallerOverlay.tsx       ← Floating overlay window content
│   │
│   ├── features/               ← Feature modules (business logic + UI glued)
│   │   │
│   │   ├── contacts/
│   │   │   ├── useContacts.ts          ← Hook: fetch paginated contact list
│   │   │   ├── useContact.ts           ← Hook: fetch single contact + timeline
│   │   │   ├── useCreateContact.ts     ← Hook: create contact mutation
│   │   │   ├── useUpdateContact.ts     ← Hook: update contact mutation
│   │   │   ├── useDeleteContact.ts     ← Hook: delete contact mutation
│   │   │   └── useAddNote.ts           ← Hook: add timeline note mutation
│   │   │
│   │   ├── voice/
│   │   │   ├── useVoiceRecorder.ts     ← Hook: manages expo-av recording lifecycle
│   │   │   ├── useAIParse.ts           ← Hook: calls /ai/parse-voice or /ai/parse-text
│   │   │   └── useVoiceToContact.ts    ← Orchestrator: voice → parse → confirm → save
│   │   │
│   │   ├── location/
│   │   │   ├── useCurrentLocation.ts   ← Hook: gets GPS on demand (not background)
│   │   │   └── useReverseGeocode.ts    ← Hook: converts coords → human label
│   │   │
│   │   ├── caller-id/          ← Android only
│   │   │   ├── CallerIDService.ts      ← Foreground service setup + teardown
│   │   │   ├── useCallerIDPermissions.ts ← Hook: checks SYSTEM_ALERT_WINDOW + PHONE_STATE
│   │   │   └── useCallerLookup.ts      ← Hook: quick local cache lookup + API fallback
│   │   │
│   │   └── auth/
│   │       ├── useAuth.ts              ← Hook: current user, login, logout, session
│   │       └── useAuthGuard.ts         ← Hook: redirects to /login if not authenticated
│   │
│   ├── services/               ← External service integrations (pure functions, no React)
│   │   ├── api/
│   │   │   ├── client.ts               ← Axios instance with base URL + auth header interceptor
│   │   │   ├── contacts.api.ts         ← All /contacts endpoint calls
│   │   │   ├── ai.api.ts               ← All /ai endpoint calls
│   │   │   └── callerID.api.ts         ← /caller-id lookup call
│   │   │
│   │   ├── supabase/
│   │   │   └── client.ts               ← Supabase client initialization
│   │   │
│   │   └── storage/
│   │       └── localCache.ts           ← AsyncStorage wrapper for Caller ID cache + offline queue
│   │
│   ├── store/                  ← Global state (Zustand)
│   │   ├── authStore.ts                ← user session, token
│   │   ├── contactsStore.ts            ← contacts list cache, selected contact
│   │   └── uiStore.ts                  ← toasts, modals, loading states
│   │
│   ├── hooks/                  ← Generic utility hooks
│   │   ├── useDebounce.ts              ← Debounce a value (for search input)
│   │   ├── usePlatform.ts              ← Returns { isAndroid, isWeb, isIOS }
│   │   └── usePermission.ts            ← Generic Expo permission request wrapper
│   │
│   ├── utils/                  ← Pure utility functions (no React, no side effects)
│   │   ├── phoneNumber.ts              ← normalizePhone(), formatDisplay(), toE164()
│   │   ├── date.ts                     ← formatRelativeTime(), formatFullDate()
│   │   ├── string.ts                   ← getInitials(), truncate(), capitalize()
│   │   └── validation.ts               ← isValidPhone(), isValidName()
│   │
│   ├── constants/              ← App-wide constants
│   │   ├── config.ts                   ← API_BASE_URL, SUPABASE_URL, keys from env
│   │   ├── permissions.ts              ← Permission identifiers (MICROPHONE, LOCATION, etc.)
│   │   └── routes.ts                   ← Route path strings (avoids magic strings in nav)
│   │
│   └── types/                  ← TypeScript interfaces for this app
│       └── index.ts                    ← Re-exports from @contactsbook/shared
│
├── assets/                     ← Static assets
│   ├── images/
│   │   ├── icon.png            ← App icon
│   │   ├── splash.png          ← Splash screen
│   │   └── adaptive-icon.png   ← Android adaptive icon
│   └── fonts/                  ← Custom fonts (if any)
│
├── android/                    ← Android native project (auto-generated by Expo)
│   └── app/src/main/
│       ├── AndroidManifest.xml ← Permissions declared here
│       └── java/.../
│           └── CallerIDModule/ ← Native module for overlay (if needed)
│
├── app.json                    ← Expo app config (name, bundle ID, permissions)
├── babel.config.js             ← Babel config
├── tsconfig.json               ← TypeScript config (strict mode)
├── tailwind.config.js          ← NativeWind / Tailwind config
├── jest.config.js              ← Jest test config
├── .env                        ← Local env vars (never committed)
├── .env.example                ← Template for required env vars
└── package.json
```

---

## Backend — `apps/backend/`

```
apps/backend/
│
├── src/
│   ├── index.ts                ← Entry point — starts Express server
│   │
│   ├── app.ts                  ← Express app setup (middleware, routes, error handler)
│   │
│   ├── routes/                 ← Route definitions (thin layer — just wires controllers)
│   │   ├── contacts.routes.ts  ← /contacts CRUD routes
│   │   ├── timeline.routes.ts  ← /contacts/:id/notes routes
│   │   ├── callerID.routes.ts  ← /caller-id/:number route
│   │   └── ai.routes.ts        ← /ai/parse-voice and /ai/parse-text routes
│   │
│   ├── controllers/            ← Request handlers (validate input, call service, return response)
│   │   ├── contacts.controller.ts
│   │   │   ├── listContacts()      ← GET /contacts — paginated list
│   │   │   ├── createContact()     ← POST /contacts
│   │   │   ├── getContact()        ← GET /contacts/:id
│   │   │   ├── updateContact()     ← PATCH /contacts/:id
│   │   │   └── deleteContact()     ← DELETE /contacts/:id
│   │   │
│   │   ├── timeline.controller.ts
│   │   │   ├── addNote()           ← POST /contacts/:id/notes
│   │   │   └── deleteNote()        ← DELETE /contacts/:id/notes/:noteId
│   │   │
│   │   ├── callerID.controller.ts
│   │   │   └── lookupNumber()      ← GET /caller-id/:number
│   │   │
│   │   └── ai.controller.ts
│   │       ├── parseVoice()        ← POST /ai/parse-voice (multipart audio)
│   │       └── parseText()         ← POST /ai/parse-text
│   │
│   ├── services/               ← Business logic (called by controllers)
│   │   ├── contacts.service.ts
│   │   │   ├── getContacts(userId, page, limit, search)
│   │   │   ├── createContact(userId, data)
│   │   │   ├── getContactById(userId, contactId)
│   │   │   ├── updateContact(userId, contactId, updates)
│   │   │   └── deleteContact(userId, contactId)
│   │   │
│   │   ├── timeline.service.ts
│   │   │   ├── addNote(userId, contactId, note, location?)
│   │   │   └── deleteNote(userId, noteId)
│   │   │
│   │   ├── callerID.service.ts
│   │   │   └── lookupByPhone(userId, phoneNumber)
│   │   │
│   │   └── ai.service.ts
│   │       ├── transcribeAudio(audioBuffer): Promise<string>   ← Whisper call
│   │       └── parseContactText(text): Promise<AIParseResult>  ← Claude call
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts   ← Verifies Supabase JWT, attaches req.user
│   │   ├── validate.middleware.ts ← Zod schema validation wrapper
│   │   └── errorHandler.ts      ← Global Express error handler (formats all errors uniformly)
│   │
│   ├── lib/
│   │   ├── supabase.ts          ← Supabase admin client (service role key)
│   │   ├── openai.ts            ← OpenAI SDK client init
│   │   └── anthropic.ts         ← Anthropic SDK client init
│   │
│   ├── schemas/                 ← Zod validation schemas for request bodies
│   │   ├── contact.schema.ts    ← CreateContactSchema, UpdateContactSchema
│   │   ├── note.schema.ts       ← AddNoteSchema
│   │   └── ai.schema.ts         ← ParseTextSchema
│   │
│   └── types/
│       └── index.ts             ← Re-exports from @contactsbook/shared + Express augmentation
│
├── .env                        ← SUPABASE_URL, SUPABASE_SERVICE_KEY, OPENAI_KEY, ANTHROPIC_KEY
├── .env.example
├── tsconfig.json
└── package.json
```

---

## Shared Package — `packages/shared/`

```
packages/shared/
│
├── src/
│   ├── types/
│   │   ├── contact.types.ts    ← Contact, SaveLocation, TimelineNote interfaces
│   │   ├── ai.types.ts         ← AIParseResult interface
│   │   └── index.ts            ← Re-exports all types
│   │
│   └── index.ts                ← Package entry point
│
├── tsconfig.json
└── package.json                ← name: "@contactsbook/shared"
```

---

## Key File Purposes (Quick Reference)

| File | What it does |
|------|-------------|
| `app/_layout.tsx` | Root layout — wraps everything in AuthProvider, QueryProvider, ToastProvider. Redirects unauthenticated users to /login. |
| `app/(tabs)/index.tsx` | Main contacts list screen. Uses `useContacts` hook. Renders `ContactList`. Has `VoiceInputButton` FAB. |
| `app/contacts/[id].tsx` | Contact detail page. Shows contact info + full timeline. Uses `useContact(id)` hook. |
| `src/features/voice/useVoiceToContact.ts` | The most important orchestration hook. Ties together: record → transcribe → parse → confirm → GPS → save. All voice-save logic lives here. |
| `src/features/caller-id/CallerIDService.ts` | Android foreground service. Starts on app boot (if permission granted). Listens for incoming calls, triggers overlay. |
| `src/services/api/client.ts` | Single Axios instance used by all API files. Injects auth token on every request. Handles 401 (refresh or logout). |
| `src/store/contactsStore.ts` | Zustand store. Caches the contacts list locally for instant UI. Synced after each mutation. |
| `apps/backend/src/services/ai.service.ts` | Calls Whisper for STT, then Claude for structured extraction. AI keys never leave the backend. |
| `apps/backend/src/middleware/auth.middleware.ts` | Decodes Supabase JWT, verifies against Supabase, attaches `req.user.id` to every request. All routes are protected. |
| `packages/shared/src/types/contact.types.ts` | Single source of truth for Contact, TimelineNote, SaveLocation types — shared by both mobile and backend. |

---

## Screen Flow Map

```
App Launch
    │
    ├── Not authenticated → /login
    │       │
    │       └── Login success → /(tabs)/index (Contacts List)
    │
    └── Authenticated → /(tabs)/index (Contacts List)
            │
            ├── Tap contact → /contacts/[id] (Contact Detail + Timeline)
            │       ├── Tap "Add Note" → inline note input
            │       └── Tap edit → edit form (name, reason, tags)
            │
            ├── Tap Search tab → /search (Search contacts)
            │
            ├── Tap Settings tab → /settings (Account, permissions, Caller ID toggle)
            │
            ├── Tap [+] FAB → Voice Input Modal
            │       ├── Hold mic → record audio
            │       ├── Release → AI parse → Confirm Card
            │       │       ├── Confirm → save + toast
            │       │       ├── Edit → edit fields → save
            │       │       └── Retry → re-record
            │       └── OR tap keyboard icon → manual text input → AI parse
            │
            └── Incoming call (Android background)
                    └── Caller ID Overlay appears
                            ├── Contact found → Name + Reason + last note
                            └── Not found → "Unknown – tap to save"
```

---

*Last updated: 2026-04-25*
