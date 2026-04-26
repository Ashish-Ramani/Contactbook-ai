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
