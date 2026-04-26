# Phase 1 — Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Set up the Turborepo monorepo, shared TypeScript types, backend skeleton with auth middleware, mobile Expo app skeleton with Supabase auth, and working Login/Signup screens — everything needed before any feature work begins.

**Architecture:** Turborepo monorepo with `apps/mobile` (Expo), `apps/backend` (Express), and `packages/shared` (types). Mobile uses Expo Router for file-based navigation. Auth is Supabase JWT — mobile gets a session token, backend verifies it on every request. Local SQLite is set up but not yet synced (Phase 3).

**Tech Stack:** Turborepo, React Native + Expo SDK 52, Expo Router, NativeWind, Zustand, Node.js + Express, Supabase JS SDK, TypeScript strict mode, Jest

---

## File Map

```
contactsbook-ai/
├── package.json                          ← root workspace + turbo scripts
├── turbo.json                            ← turborepo pipeline config
├── .gitignore
│
├── packages/
│   └── shared/
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── types/
│           │   ├── contact.types.ts      ← Contact, TimelineNote, SaveLocation
│           │   ├── ai.types.ts           ← AIParseResult
│           │   └── sync.types.ts         ← SyncStatus, SyncableRecord
│           └── index.ts                  ← re-exports everything
│
├── apps/
│   ├── backend/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── jest.config.js
│   │   ├── .env.example
│   │   ├── src/
│   │   │   ├── index.ts                  ← starts server on PORT
│   │   │   ├── app.ts                    ← express app, middleware, routes
│   │   │   ├── lib/
│   │   │   │   └── supabase.ts           ← supabase admin client
│   │   │   └── middleware/
│   │   │       └── auth.middleware.ts    ← verifies JWT, attaches req.user
│   │   └── tests/
│   │       └── middleware/
│   │           └── auth.middleware.test.ts
│   │
│   └── mobile/
│       ├── package.json
│       ├── app.json                      ← expo config (name, bundle id, permissions)
│       ├── tsconfig.json
│       ├── babel.config.js
│       ├── tailwind.config.js
│       ├── jest.config.js
│       ├── app/
│       │   ├── _layout.tsx               ← root layout: providers + auth gate
│       │   ├── (auth)/
│       │   │   ├── _layout.tsx           ← stack layout, no tab bar
│       │   │   ├── login.tsx             ← login screen
│       │   │   └── signup.tsx            ← signup screen
│       │   └── (tabs)/
│       │       ├── _layout.tsx           ← tab bar (placeholder screens)
│       │       └── index.tsx             ← contacts tab placeholder
│       └── src/
│           ├── lib/
│           │   └── supabase.ts           ← supabase client (anon key)
│           ├── store/
│           │   └── authStore.ts          ← zustand: session, user, loading
│           ├── services/
│           │   └── api/
│           │       └── client.ts         ← axios instance with auth header
│           └── constants/
│               └── config.ts             ← env vars
```

---

## Task 1: Monorepo Scaffold

**Files:**
- Create: `package.json`
- Create: `turbo.json`
- Create: `.gitignore`
- Create: `packages/shared/package.json`
- Create: `apps/backend/package.json`
- Create: `apps/mobile/package.json`

- [ ] **Step 1: Create root `package.json`**

```json
{
  "name": "contactsbook-ai",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.4.0"
  }
}
```

- [ ] **Step 2: Create `turbo.json`**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "lint": {}
  }
}
```

- [ ] **Step 3: Create `.gitignore`**

```
node_modules/
dist/
.expo/
.env
*.env.local
.turbo/
coverage/
.superpowers/
```

- [ ] **Step 4: Create `packages/shared/package.json`**

```json
{
  "name": "@contactsbook/shared",
  "version": "0.0.1",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "build": "tsc",
    "lint": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.4.0"
  }
}
```

- [ ] **Step 5: Create `packages/shared/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "declaration": true,
    "outDir": "./dist"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 6: Install root dependencies**

Run from project root:
```bash
npm install
```

- [ ] **Step 7: Commit**

```bash
git add package.json turbo.json .gitignore packages/shared/package.json packages/shared/tsconfig.json
git commit -m "chore: initialize turborepo monorepo scaffold"
```

---

## Task 2: Shared Types Package

**Files:**
- Create: `packages/shared/src/types/contact.types.ts`
- Create: `packages/shared/src/types/ai.types.ts`
- Create: `packages/shared/src/types/sync.types.ts`
- Create: `packages/shared/src/index.ts`

- [ ] **Step 1: Create `packages/shared/src/types/sync.types.ts`**

```typescript
export type SyncStatus = 'synced' | 'pending_push' | 'pending_delete';

export interface SyncableRecord {
  sync_status: SyncStatus;
  updated_at: string;   // ISO 8601
  device_id: string;
}
```

- [ ] **Step 2: Create `packages/shared/src/types/contact.types.ts`**

```typescript
import { SyncableRecord } from './sync.types';

export interface SaveLocation {
  latitude: number;
  longitude: number;
  label: string;  // "Mumbai, Maharashtra"
}

export interface Contact extends SyncableRecord {
  id: string;
  user_id: string;
  name: string;
  phone_number: string;  // E.164 format: "+919876543210"
  reason: string;
  avatar_url?: string;
  tags?: string[];
  lat?: number;
  lng?: number;
  location_label?: string;
  created_at: string;    // ISO 8601
}

export interface TimelineNote extends SyncableRecord {
  id: string;
  contact_id: string;
  user_id: string;
  note: string;
  note_type: 'auto' | 'manual' | 'call_log';
  lat?: number;
  lng?: number;
  location_label?: string;
  created_at: string;
}

export interface CreateContactInput {
  name: string;
  phone_number: string;
  reason: string;
  lat?: number;
  lng?: number;
  location_label?: string;
  tags?: string[];
}

export interface UpdateContactInput {
  name?: string;
  reason?: string;
  tags?: string[];
  avatar_url?: string;
}
```

- [ ] **Step 3: Create `packages/shared/src/types/ai.types.ts`**

```typescript
export interface AIParseResult {
  name: string | null;
  phone_number: string | null;
  reason: string | null;
  confidence: 'high' | 'medium' | 'low';
  raw_transcript?: string;
}
```

- [ ] **Step 4: Create `packages/shared/src/index.ts`**

```typescript
export * from './types/contact.types';
export * from './types/ai.types';
export * from './types/sync.types';
```

- [ ] **Step 5: Verify types compile**

```bash
cd packages/shared && npx tsc --noEmit
```
Expected: no errors, no output.

- [ ] **Step 6: Commit**

```bash
git add packages/shared/src/
git commit -m "feat(shared): add Contact, TimelineNote, AIParseResult types"
```

---

## Task 3: Backend Scaffold

**Files:**
- Create: `apps/backend/package.json`
- Create: `apps/backend/tsconfig.json`
- Create: `apps/backend/jest.config.js`
- Create: `apps/backend/.env.example`
- Create: `apps/backend/src/index.ts`
- Create: `apps/backend/src/app.ts`

- [ ] **Step 1: Create `apps/backend/package.json`**

```json
{
  "name": "@contactsbook/backend",
  "version": "0.0.1",
  "scripts": {
    "dev": "nodemon --watch src --ext ts --exec ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "jest"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.43.0",
    "cors": "^2.8.5",
    "dotenv": "^16.4.0",
    "express": "^4.19.0",
    "helmet": "^7.1.0"
  },
  "devDependencies": {
    "@contactsbook/shared": "*",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.12",
    "@types/node": "^20.12.0",
    "@types/supertest": "^6.0.2",
    "jest": "^29.7.0",
    "nodemon": "^3.1.0",
    "supertest": "^7.0.0",
    "ts-jest": "^29.1.0",
    "ts-node": "^10.9.2",
    "typescript": "^5.4.0"
  }
}
```

- [ ] **Step 2: Create `apps/backend/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "paths": {
      "@contactsbook/shared": ["../../packages/shared/src/index.ts"]
    }
  },
  "include": ["src/**/*", "tests/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 3: Create `apps/backend/jest.config.js`**

```js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  moduleNameMapper: {
    '@contactsbook/shared': '<rootDir>/../../packages/shared/src/index.ts',
  },
};
```

- [ ] **Step 4: Create `apps/backend/.env.example`**

```
PORT=3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key
```

- [ ] **Step 5: Create `apps/backend/src/app.ts`**

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
```

- [ ] **Step 6: Create `apps/backend/src/index.ts`**

```typescript
import 'dotenv/config';
import { app } from './app';

const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
```

- [ ] **Step 7: Install backend dependencies**

```bash
cd apps/backend && npm install
```

- [ ] **Step 8: Verify server starts**

```bash
cd apps/backend && cp .env.example .env
# fill in real values in .env, then:
npm run dev
```
Expected: `Backend running on http://localhost:3000`

Test health endpoint:
```bash
curl http://localhost:3000/health
```
Expected: `{"status":"ok","timestamp":"..."}`

- [ ] **Step 9: Commit**

```bash
git add apps/backend/
git commit -m "feat(backend): add express app scaffold with health endpoint"
```

---

## Task 4: Supabase Schema + RLS

**Files:**
- Create: `apps/backend/src/lib/supabase.ts`
- Create: `apps/backend/src/db/schema.sql`

> Run this SQL in the Supabase dashboard SQL editor (Project → SQL Editor → New query).

- [ ] **Step 1: Create `apps/backend/src/db/schema.sql`**

```sql
-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  phone_number    TEXT NOT NULL,
  reason          TEXT NOT NULL DEFAULT '',
  avatar_url      TEXT,
  tags            TEXT[],
  lat             DOUBLE PRECISION,
  lng             DOUBLE PRECISION,
  location_label  TEXT,
  sync_status     TEXT NOT NULL DEFAULT 'synced'
                  CHECK (sync_status IN ('synced','pending_push','pending_delete')),
  device_id       TEXT NOT NULL DEFAULT '',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, phone_number)
);

-- Timeline notes table
CREATE TABLE IF NOT EXISTS timeline_notes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id      UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note            TEXT NOT NULL,
  note_type       TEXT NOT NULL DEFAULT 'manual'
                  CHECK (note_type IN ('auto','manual','call_log')),
  lat             DOUBLE PRECISION,
  lng             DOUBLE PRECISION,
  location_label  TEXT,
  sync_status     TEXT NOT NULL DEFAULT 'synced'
                  CHECK (sync_status IN ('synced','pending_push','pending_delete')),
  device_id       TEXT NOT NULL DEFAULT '',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_contacts_user_id
  ON contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_contacts_phone
  ON contacts(user_id, phone_number);
CREATE INDEX IF NOT EXISTS idx_timeline_contact_id
  ON timeline_notes(contact_id);
CREATE INDEX IF NOT EXISTS idx_timeline_created_at
  ON timeline_notes(contact_id, created_at DESC);

-- Row Level Security
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_contacts" ON contacts
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "users_own_notes" ON timeline_notes
  FOR ALL USING (auth.uid() = user_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER notes_updated_at
  BEFORE UPDATE ON timeline_notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

- [ ] **Step 2: Run schema in Supabase dashboard**

Open Supabase → SQL Editor → paste contents of `schema.sql` → Run.
Expected: "Success. No rows returned."

- [ ] **Step 3: Create `apps/backend/src/lib/supabase.ts`**

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
}

// Service role client — bypasses RLS for admin operations
// NEVER expose this key to the client
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
```

- [ ] **Step 4: Verify Supabase client initialises**

Add a temporary test to `apps/backend/src/index.ts` (remove after verifying):
```typescript
import { supabaseAdmin } from './lib/supabase';
const { data, error } = await supabaseAdmin.from('contacts').select('count').limit(1);
console.log('Supabase connected:', error ? error.message : 'ok');
```
Run `npm run dev`. Expected: `Supabase connected: ok`
Remove the temporary test lines.

- [ ] **Step 5: Commit**

```bash
git add apps/backend/src/lib/supabase.ts apps/backend/src/db/schema.sql
git commit -m "feat(backend): add Supabase admin client and DB schema"
```

---

## Task 5: Backend Auth Middleware

**Files:**
- Create: `apps/backend/src/middleware/auth.middleware.ts`
- Create: `apps/backend/tests/middleware/auth.middleware.test.ts`

- [ ] **Step 1: Write the failing test**

Create `apps/backend/tests/middleware/auth.middleware.test.ts`:

```typescript
import { Request, Response, NextFunction } from 'express';
import { authMiddleware } from '../../src/middleware/auth.middleware';

// Mock supabase admin
jest.mock('../../src/lib/supabase', () => ({
  supabaseAdmin: {
    auth: {
      getUser: jest.fn(),
    },
  },
}));

import { supabaseAdmin } from '../../src/lib/supabase';

const mockGetUser = supabaseAdmin.auth.getUser as jest.Mock;

function makeReq(authHeader?: string): Partial<Request> {
  return {
    headers: authHeader ? { authorization: authHeader } : {},
  };
}

function makeRes(): { status: jest.Mock; json: jest.Mock } {
  const res = { status: jest.fn(), json: jest.fn() };
  res.status.mockReturnValue(res);
  return res;
}

describe('authMiddleware', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns 401 when no Authorization header', async () => {
    const req = makeReq();
    const res = makeRes();
    const next = jest.fn();

    await authMiddleware(req as Request, res as unknown as Response, next as NextFunction);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: { message: 'Missing authorization header', code: 'UNAUTHORIZED', status: 401 } });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when token is invalid', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: { message: 'Invalid token' } });
    const req = makeReq('Bearer bad-token');
    const res = makeRes();
    const next = jest.fn();

    await authMiddleware(req as Request, res as unknown as Response, next as NextFunction);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches user and calls next when token is valid', async () => {
    const fakeUser = { id: 'user-123', email: 'test@example.com' };
    mockGetUser.mockResolvedValue({ data: { user: fakeUser }, error: null });
    const req = makeReq('Bearer valid-token') as Request & { user?: { id: string; email: string } };
    const res = makeRes();
    const next = jest.fn();

    await authMiddleware(req as Request, res as unknown as Response, next as NextFunction);

    expect((req as any).user).toEqual(fakeUser);
    expect(next).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test — verify it fails**

```bash
cd apps/backend && npx jest tests/middleware/auth.middleware.test.ts --no-coverage
```
Expected: FAIL — "Cannot find module '../../src/middleware/auth.middleware'"

- [ ] **Step 3: Create `apps/backend/src/middleware/auth.middleware.ts`**

```typescript
import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../lib/supabase';

// Extend Express Request to carry authenticated user
declare global {
  namespace Express {
    interface Request {
      user: { id: string; email?: string };
    }
  }
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({
      error: { message: 'Missing authorization header', code: 'UNAUTHORIZED', status: 401 },
    });
    return;
  }

  const token = authHeader.slice(7);
  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data.user) {
    res.status(401).json({
      error: { message: 'Invalid or expired token', code: 'UNAUTHORIZED', status: 401 },
    });
    return;
  }

  req.user = { id: data.user.id, email: data.user.email };
  next();
}
```

- [ ] **Step 4: Run test — verify it passes**

```bash
cd apps/backend && npx jest tests/middleware/auth.middleware.test.ts --no-coverage
```
Expected: PASS — 3 tests passed.

- [ ] **Step 5: Wire middleware into `app.ts` (protected route example)**

Add to `apps/backend/src/app.ts`:
```typescript
import { authMiddleware } from './middleware/auth.middleware';

// Protected route example — all real routes will use this
app.get('/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});
```

- [ ] **Step 6: Commit**

```bash
git add apps/backend/src/middleware/ apps/backend/tests/
git commit -m "feat(backend): add JWT auth middleware with tests"
```

---

## Task 6: Mobile App Scaffold

**Files:**
- Create: `apps/mobile/package.json`
- Create: `apps/mobile/app.json`
- Create: `apps/mobile/tsconfig.json`
- Create: `apps/mobile/babel.config.js`
- Create: `apps/mobile/tailwind.config.js`

- [ ] **Step 1: Create `apps/mobile/package.json`**

```json
{
  "name": "@contactsbook/mobile",
  "version": "0.0.1",
  "main": "expo-router/entry",
  "scripts": {
    "dev": "expo start",
    "android": "expo run:android",
    "web": "expo start --web",
    "test": "jest",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@contactsbook/shared": "*",
    "@expo/vector-icons": "^14.0.0",
    "@supabase/supabase-js": "^2.43.0",
    "axios": "^1.7.0",
    "expo": "~52.0.0",
    "expo-location": "~17.0.0",
    "expo-router": "~4.0.0",
    "expo-secure-store": "~13.0.0",
    "expo-sqlite": "~14.0.0",
    "expo-status-bar": "~2.0.0",
    "nativewind": "^4.0.1",
    "react": "18.3.2",
    "react-native": "0.76.5",
    "react-native-safe-area-context": "4.12.0",
    "react-native-screens": "~4.3.0",
    "zustand": "^5.0.0"
  },
  "devDependencies": {
    "@babel/core": "^7.24.0",
    "@types/jest": "^29.5.12",
    "@types/react": "~18.3.0",
    "@types/react-native": "~0.76.0",
    "jest": "^29.7.0",
    "jest-expo": "~52.0.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.4.0"
  }
}
```

- [ ] **Step 2: Create `apps/mobile/app.json`**

```json
{
  "expo": {
    "name": "AI Contacts Book",
    "slug": "contactsbook-ai",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "contactsbook",
    "userInterfaceStyle": "automatic",
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "package": "com.contactsbookai.app",
      "permissions": [
        "android.permission.RECORD_AUDIO",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.READ_CONTACTS",
        "android.permission.WRITE_CONTACTS",
        "android.permission.READ_PHONE_STATE",
        "android.permission.SYSTEM_ALERT_WINDOW",
        "android.permission.FOREGROUND_SERVICE"
      ]
    },
    "web": {
      "bundler": "metro",
      "output": "static",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      "expo-secure-store",
      [
        "expo-location",
        { "locationAlwaysAndWhenInUsePermission": "Allow AI Contacts to access your location to tag where you saved a contact." }
      ]
    ],
    "experiments": {
      "typedRoutes": true
    }
  }
}
```

- [ ] **Step 3: Create `apps/mobile/tsconfig.json`**

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "paths": {
      "@/*": ["./src/*"],
      "@contactsbook/shared": ["../../packages/shared/src/index.ts"]
    }
  }
}
```

- [ ] **Step 4: Create `apps/mobile/babel.config.js`**

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
```

- [ ] **Step 5: Create `apps/mobile/tailwind.config.js`**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',    // indigo-500
        surface: '#f8fafc',    // slate-50
        muted: '#94a3b8',      // slate-400
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 6: Install mobile dependencies**

```bash
cd apps/mobile && npm install
```

- [ ] **Step 7: Create placeholder assets directory**

```bash
mkdir -p apps/mobile/assets/images
```
Add any placeholder `icon.png`, `adaptive-icon.png`, `splash.png` (1024×1024px) for now.

- [ ] **Step 8: Commit**

```bash
git add apps/mobile/
git commit -m "feat(mobile): add Expo app scaffold with NativeWind and Expo Router"
```

---

## Task 7: Supabase Client + Config (Mobile)

**Files:**
- Create: `apps/mobile/src/constants/config.ts`
- Create: `apps/mobile/src/lib/supabase.ts`
- Create: `apps/mobile/.env.example`

- [ ] **Step 1: Create `apps/mobile/.env.example`**

```
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

- [ ] **Step 2: Copy to `.env` and fill in real values**

```bash
cd apps/mobile && cp .env.example .env
```
Fill `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from your Supabase project dashboard (Settings → API).

- [ ] **Step 3: Create `apps/mobile/src/constants/config.ts`**

```typescript
export const Config = {
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000',
  SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
} as const;
```

- [ ] **Step 4: Create `apps/mobile/src/lib/supabase.ts`**

```typescript
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Config } from '../constants/config';

// Custom storage adapter that uses SecureStore for token persistence
const ExpoSecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export const supabase = createClient(Config.SUPABASE_URL, Config.SUPABASE_ANON_KEY, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

- [ ] **Step 5: Create `apps/mobile/src/services/api/client.ts`**

```typescript
import axios from 'axios';
import { supabase } from '../../lib/supabase';
import { Config } from '../../constants/config';

export const apiClient = axios.create({
  baseURL: Config.API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Supabase JWT to every request
apiClient.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  if (data.session?.access_token) {
    config.headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  return config;
});

// Redirect to login on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await supabase.auth.signOut();
    }
    return Promise.reject(error);
  }
);
```

- [ ] **Step 6: Commit**

```bash
git add apps/mobile/src/ apps/mobile/.env.example
git commit -m "feat(mobile): add Supabase client, secure token storage, and axios API client"
```

---

## Task 8: Auth Store (Zustand)

**Files:**
- Create: `apps/mobile/src/store/authStore.ts`

- [ ] **Step 1: Create `apps/mobile/src/store/authStore.ts`**

```typescript
import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthStore {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  signInWithEmail: (email: string, password: string) => Promise<string | null>;
  signUpWithEmail: (email: string, password: string) => Promise<string | null>;
  signInWithGoogle: () => Promise<string | null>;
  signOut: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  session: null,
  user: null,
  isLoading: false,
  isInitialized: false,

  initialize: async () => {
    const { data } = await supabase.auth.getSession();
    set({
      session: data.session,
      user: data.session?.user ?? null,
      isInitialized: true,
    });

    // Listen for auth state changes (token refresh, sign out, etc.)
    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null });
    });
  },

  signInWithEmail: async (email, password) => {
    set({ isLoading: true });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    set({ isLoading: false });
    return error?.message ?? null;
  },

  signUpWithEmail: async (email, password) => {
    set({ isLoading: true });
    const { error } = await supabase.auth.signUp({ email, password });
    set({ isLoading: false });
    return error?.message ?? null;
  },

  signInWithGoogle: async () => {
    set({ isLoading: true });
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: 'contactsbook://auth/callback' },
    });
    set({ isLoading: false });
    return error?.message ?? null;
  },

  signOut: async () => {
    set({ isLoading: true });
    await supabase.auth.signOut();
    set({ session: null, user: null, isLoading: false });
  },
}));
```

- [ ] **Step 2: Commit**

```bash
git add apps/mobile/src/store/authStore.ts
git commit -m "feat(mobile): add Zustand auth store with email + Google OAuth"
```

---

## Task 9: Auth Screens (Login + Signup)

**Files:**
- Create: `apps/mobile/app/(auth)/_layout.tsx`
- Create: `apps/mobile/app/(auth)/login.tsx`
- Create: `apps/mobile/app/(auth)/signup.tsx`

- [ ] **Step 1: Create `apps/mobile/app/(auth)/_layout.tsx`**

```tsx
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
```

- [ ] **Step 2: Create `apps/mobile/app/(auth)/login.tsx`**

```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { signInWithEmail, signInWithGoogle, isLoading } = useAuthStore();

  async function handleEmailLogin() {
    setError(null);
    const err = await signInWithEmail(email.trim(), password);
    if (err) {
      setError(err);
    } else {
      router.replace('/(tabs)/');
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    const err = await signInWithGoogle();
    if (err) setError(err);
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View className="flex-1 justify-center px-6">
        <Text className="text-3xl font-bold text-center text-primary mb-2">
          AI Contacts Book
        </Text>
        <Text className="text-base text-muted text-center mb-10">
          Never forget who called.
        </Text>

        {error && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <Text className="text-red-600 text-sm">{error}</Text>
          </View>
        )}

        <TextInput
          className="border border-slate-200 rounded-xl px-4 py-3 mb-3 text-base"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!isLoading}
        />
        <TextInput
          className="border border-slate-200 rounded-xl px-4 py-3 mb-6 text-base"
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!isLoading}
        />

        <Pressable
          className="bg-primary rounded-xl py-4 mb-3 items-center"
          onPress={handleEmailLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-base">Sign In</Text>
          )}
        </Pressable>

        <Pressable
          className="border border-slate-200 rounded-xl py-4 mb-6 items-center"
          onPress={handleGoogleLogin}
          disabled={isLoading}
        >
          <Text className="text-slate-700 font-semibold text-base">Continue with Google</Text>
        </Pressable>

        <Link href="/(auth)/signup" asChild>
          <Pressable className="items-center">
            <Text className="text-muted text-sm">
              No account? <Text className="text-primary font-semibold">Sign up</Text>
            </Text>
          </Pressable>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}
```

- [ ] **Step 3: Create `apps/mobile/app/(auth)/signup.tsx`**

```tsx
import { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

export default function SignupScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { signUpWithEmail, isLoading } = useAuthStore();

  async function handleSignup() {
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    const err = await signUpWithEmail(email.trim(), password);
    if (err) {
      setError(err);
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <View className="flex-1 bg-white justify-center px-6">
        <Text className="text-2xl font-bold text-center mb-4">Check your email</Text>
        <Text className="text-muted text-center mb-8">
          We sent a confirmation link to {email}. Click it to activate your account.
        </Text>
        <Link href="/(auth)/login" asChild>
          <Pressable className="bg-primary rounded-xl py-4 items-center">
            <Text className="text-white font-semibold text-base">Back to Login</Text>
          </Pressable>
        </Link>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View className="flex-1 justify-center px-6">
        <Text className="text-3xl font-bold text-center text-primary mb-2">Create Account</Text>
        <Text className="text-base text-muted text-center mb-10">
          Start saving contacts smarter.
        </Text>

        {error && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <Text className="text-red-600 text-sm">{error}</Text>
          </View>
        )}

        <TextInput
          className="border border-slate-200 rounded-xl px-4 py-3 mb-3 text-base"
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!isLoading}
        />
        <TextInput
          className="border border-slate-200 rounded-xl px-4 py-3 mb-6 text-base"
          placeholder="Password (min 6 characters)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!isLoading}
        />

        <Pressable
          className="bg-primary rounded-xl py-4 mb-3 items-center"
          onPress={handleSignup}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-base">Create Account</Text>
          )}
        </Pressable>

        <Link href="/(auth)/login" asChild>
          <Pressable className="items-center">
            <Text className="text-muted text-sm">
              Already have an account?{' '}
              <Text className="text-primary font-semibold">Sign in</Text>
            </Text>
          </Pressable>
        </Link>
      </View>
    </KeyboardAvoidingView>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add apps/mobile/app/(auth)/
git commit -m "feat(mobile): add login and signup screens with Supabase auth"
```

---

## Task 10: Root Layout + Auth Gate + Tabs Placeholder

**Files:**
- Create: `apps/mobile/app/_layout.tsx`
- Create: `apps/mobile/app/(tabs)/_layout.tsx`
- Create: `apps/mobile/app/(tabs)/index.tsx`

- [ ] **Step 1: Create `apps/mobile/app/(tabs)/_layout.tsx`**

```tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#94a3b8',
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Contacts',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
```

- [ ] **Step 2: Create `apps/mobile/app/(tabs)/index.tsx`**

```tsx
import { View, Text } from 'react-native';

export default function ContactsTab() {
  return (
    <View className="flex-1 bg-surface items-center justify-center">
      <Text className="text-xl font-semibold text-slate-700">Contacts</Text>
      <Text className="text-muted mt-2">Phase 3 — coming soon</Text>
    </View>
  );
}
```

- [ ] **Step 3: Create `apps/mobile/app/_layout.tsx`**

```tsx
import { useEffect } from 'react';
import { router, Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/store/authStore';
import { View, ActivityIndicator } from 'react-native';

export default function RootLayout() {
  const { isInitialized, session, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    if (session) {
      router.replace('/(tabs)/');
    } else {
      router.replace('/(auth)/login');
    }
  }, [isInitialized, session]);

  if (!isInitialized) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="auto" />
      <Slot />
    </>
  );
}
```

- [ ] **Step 4: Run the app and verify auth flow**

```bash
cd apps/mobile && npx expo start --android
```

Expected behaviour:
1. App launches → spinner shown while `initialize()` runs
2. No session → redirects to `/login`
3. Enter valid credentials → redirects to `/(tabs)/` showing "Contacts — Phase 3 coming soon"
4. Kill and reopen app → session persists (SecureStore) → lands directly on tabs

- [ ] **Step 5: Commit**

```bash
git add apps/mobile/app/
git commit -m "feat(mobile): add root layout with auth gate and placeholder tabs"
```

---

## Phase 1 Complete ✓

**What's working after this phase:**
- Turborepo monorepo with all 3 packages wired together
- Supabase schema deployed (contacts + timeline_notes + RLS)
- Backend Express server with JWT auth middleware (tested)
- Mobile app with working Login / Signup (email + Google OAuth)
- Session persistence via SecureStore — stays logged in across restarts
- Auth gate in root layout — unauthenticated users can't reach tabs
- Zustand auth store with sign-in, sign-up, sign-out
- Shared TypeScript types used by both apps
- NativeWind styling working

**Next:** Phase 2 — UI Screens via Stitch MCP  
Plan: `docs/superpowers/plans/2026-04-26-phase-2-ui-screens.md` (written after Phase 1 ships)

---

*Plan written: 2026-04-26*  
*Spec reference: docs/superpowers/specs/2026-04-26-ai-contacts-book-design.md*
