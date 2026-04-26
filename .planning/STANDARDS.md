# AI Contacts Book — Coding Standards & Conventions

> These rules exist so any developer can open any file and immediately understand it.
> Consistency > personal preference. If in doubt, follow what's already written.

---

## 1. Language & Config

- **TypeScript strict mode** — no `any`, no `@ts-ignore` without a comment explaining why
- `tsconfig.json` must have `"strict": true`, `"noImplicitAny": true`, `"strictNullChecks": true`
- All files are `.ts` or `.tsx`. No `.js` files in `src/`
- Node target: `ES2022`. React Native: as per Expo default

---

## 2. File Naming

| Type | Convention | Example |
|------|-----------|---------|
| React component | PascalCase `.tsx` | `ContactCard.tsx` |
| Hook | camelCase, starts with `use` | `useVoiceRecorder.ts` |
| Service / utility | camelCase | `contacts.api.ts`, `phoneNumber.ts` |
| Type file | camelCase | `contact.types.ts` |
| Constants file | camelCase | `config.ts` |
| Route file (Expo Router) | lowercase, kebab-case | `login.tsx`, `[id].tsx` |
| Test file | same name + `.test.ts(x)` | `ContactCard.test.tsx` |

---

## 3. Folder Rules

- **One responsibility per folder.** `components/contacts/` only has contact UI. Not auth, not voice.
- **No barrel files in feature folders.** Only `ui/index.ts` re-exports (it's a design system). Feature hooks are imported directly.
- **No circular imports.** Flow is always: `screens → features → services → lib`. Never reverse.
- **Platform-specific code** goes in files ending with `.android.ts` or `.web.ts` (React Native will auto-pick). Example: `CallerIDService.android.ts`.

---

## 4. Component Rules

### Structure of every component file
```tsx
// 1. Imports (external first, then internal)
import React from 'react';
import { View, Text } from 'react-native';
import { Contact } from '@contactsbook/shared';
import { Avatar } from '@/components/ui';
import { formatRelativeTime } from '@/utils/date';

// 2. Types (props interface directly above component)
interface ContactCardProps {
  contact: Contact;
  onPress: (contact: Contact) => void;
}

// 3. Component (named export only — no default exports)
export function ContactCard({ contact, onPress }: ContactCardProps) {
  // 3a. Hooks first
  // 3b. Derived values / memos
  // 3c. Handlers
  // 3d. Render
  return (
    <View>
      ...
    </View>
  );
}
```

**Rules:**
- No `export default` — always named exports. Makes refactoring and search easier.
- Props interface always named `[ComponentName]Props`
- No business logic in components. Components call hooks — hooks call services.
- No inline styles. Use NativeWind classes or StyleSheet.create().

---

## 5. Hook Rules

### Structure of every custom hook
```ts
// useVoiceRecorder.ts

import { useState, useCallback } from 'react';
import { Audio } from 'expo-av';

// Return type explicitly defined
interface UseVoiceRecorderReturn {
  isRecording: boolean;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string | null>;  // returns file URI or null
  error: string | null;
}

export function useVoiceRecorder(): UseVoiceRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startRecording = useCallback(async () => {
    // ...
  }, []);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    // ...
    return null;
  }, []);

  return { isRecording, startRecording, stopRecording, error };
}
```

**Rules:**
- Always define and export the return type interface
- Use `useCallback` for all functions returned from hooks (prevents re-render loops)
- Errors are returned as state, never thrown out of hooks
- Hooks do one thing. `useVoiceToContact` orchestrates; `useVoiceRecorder` only records.

---

## 6. API Service Rules

### Structure of every API file
```ts
// contacts.api.ts

import { apiClient } from './client';
import { Contact, CreateContactInput } from '@contactsbook/shared';

// Each function maps to exactly one endpoint
export async function fetchContacts(page = 1, limit = 20): Promise<Contact[]> {
  const { data } = await apiClient.get('/contacts', { params: { page, limit } });
  return data;
}

export async function createContact(input: CreateContactInput): Promise<Contact> {
  const { data } = await apiClient.post('/contacts', input);
  return data;
}
```

**Rules:**
- Each function = one API call. No function calls two endpoints.
- Always type input and output. Never return `any`.
- Error handling happens in the Axios interceptor in `client.ts`, not here.
- Functions are pure — no state, no hooks, no React.

---

## 7. Backend Controller Rules

```ts
// contacts.controller.ts
import { Request, Response, NextFunction } from 'express';
import { contactsService } from '../services/contacts.service';

// Controller = validate → call service → respond
// NO business logic in controllers
export async function createContact(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user.id;                        // set by auth middleware
    const contact = await contactsService.createContact(userId, req.body);
    res.status(201).json(contact);
  } catch (error) {
    next(error);                                       // always pass to error handler
  }
}
```

**Rules:**
- Controllers never contain business logic. They: validate → call service → send response.
- Always `try/catch` and pass to `next(error)` — never swallow errors.
- `req.user` is set by `auth.middleware.ts` — trust it, don't re-verify in controllers.

---

## 8. Backend Service Rules

```ts
// contacts.service.ts
import { supabaseAdmin } from '../lib/supabase';
import { Contact, CreateContactInput } from '@contactsbook/shared';
import { normalizePhone } from '../utils/phoneNumber';

// Services contain ALL business logic
// They are testable in isolation (no req/res dependency)
export async function createContact(
  userId: string,
  input: CreateContactInput
): Promise<Contact> {
  const normalized = normalizePhone(input.phone_number);

  const { data, error } = await supabaseAdmin
    .from('contacts')
    .insert({ ...input, phone_number: normalized, user_id: userId })
    .select()
    .single();

  if (error) throw new Error(`Failed to create contact: ${error.message}`);
  return data;
}
```

**Rules:**
- Services know nothing about HTTP — no `req`, `res`, `status codes`.
- Always throw an `Error` with a clear message on failure.
- All database calls live in services, never in controllers or routes.

---

## 9. State Management (Zustand) Rules

```ts
// contactsStore.ts
import { create } from 'zustand';
import { Contact } from '@contactsbook/shared';

interface ContactsStore {
  contacts: Contact[];
  isLoading: boolean;
  setContacts: (contacts: Contact[]) => void;
  addContact: (contact: Contact) => void;
  removeContact: (id: string) => void;
}

export const useContactsStore = create<ContactsStore>((set) => ({
  contacts: [],
  isLoading: false,
  setContacts: (contacts) => set({ contacts }),
  addContact: (contact) => set((state) => ({
    contacts: [contact, ...state.contacts],
  })),
  removeContact: (id) => set((state) => ({
    contacts: state.contacts.filter((c) => c.id !== id),
  })),
}));
```

**Rules:**
- Store holds UI-layer cache only. Source of truth is always the backend/Supabase.
- No async logic in stores (no API calls). Async lives in feature hooks.
- Actions are plain state setters. Feature hooks call the API, then call the store setter.

---

## 10. Error Handling Rules

**Frontend:**
- Never show raw error messages to users. Map API errors → user-friendly toast messages.
- Network errors → "Connection issue. Please check your internet."
- Permission denied → direct to settings with explanation.
- AI parse fails → fall back to manual form, never block the user.

**Backend:**
- All errors flow through `errorHandler.ts` middleware.
- Standard error response shape:
```json
{
  "error": {
    "message": "Contact not found",
    "code": "CONTACT_NOT_FOUND",
    "status": 404
  }
}
```
- Never expose stack traces or internal DB errors to the client in production.

---

## 11. Environment Variables

**Mobile (`apps/mobile/.env`):**
```
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```
Note: `EXPO_PUBLIC_` prefix exposes to client. Never put secret keys here.

**Backend (`apps/backend/.env`):**
```
PORT=3000
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...        # Secret — never in client
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

**Rules:**
- `.env` is never committed. `.env.example` is always committed with placeholder values.
- Secret keys (service role, AI keys) live only in backend `.env`.
- Frontend only uses `EXPO_PUBLIC_` vars — these are safe to expose (Supabase anon key is designed to be public with RLS).

---

## 12. Testing Standards

**What to test:**
- `utils/` — 100% coverage. Pure functions, easy to test.
- `services/` (backend) — integration tests with a test Supabase project.
- Feature hooks — unit tests with mocked API responses.
- Controllers — integration tests via supertest.
- Components — test user interactions (press, input), not implementation details.

**What NOT to test:**
- Expo Router screens directly (test the feature hooks they use instead)
- Third-party SDK behavior (Supabase, Whisper — trust them)
- Zustand stores directly (test via hooks that use them)

**Test file location:** Co-located with source file.
```
src/utils/phoneNumber.ts
src/utils/phoneNumber.test.ts   ← same folder
```

---

## 13. Git Commit Convention

Format: `type(scope): short description`

| Type | When |
|------|------|
| `feat` | New feature |
| `fix` | Bug fix |
| `refactor` | Code change, no feature/fix |
| `test` | Adding/fixing tests |
| `chore` | Config, deps, tooling |
| `docs` | Documentation only |

Examples:
```
feat(voice): add waveform animation during recording
fix(caller-id): prevent overlay crash when contact has no notes
feat(contacts): add tag filtering to contacts list
chore: upgrade expo to sdk 52
```

**Rules:**
- Never commit directly to `main`. All work goes through PRs.
- Branch naming: `feat/voice-input`, `fix/caller-id-crash`, `chore/upgrade-expo`
- PRs require: description of what + why, and a test plan.

---

## 14. Android-Specific Rules

- Caller ID service code lives in `src/features/caller-id/` with `.android.ts` extension.
- All required Android permissions must be listed in `android/app/src/main/AndroidManifest.xml`.
- Required permissions for this app:
  - `RECORD_AUDIO` — voice input
  - `ACCESS_FINE_LOCATION` — GPS tagging
  - `READ_CONTACTS` / `WRITE_CONTACTS` — sync with device contacts (optional)
  - `READ_PHONE_STATE` — detect incoming calls
  - `SYSTEM_ALERT_WINDOW` — Caller ID overlay
  - `FOREGROUND_SERVICE` — keep Caller ID service running
- Explain every permission to the user before requesting it. Show rationale screen first.

---

*Last updated: 2026-04-25*
