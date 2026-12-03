-- Multi-tenancy: each couple gets their own wedding record.

CREATE TABLE weddings (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,60}[a-z0-9]$'),
  content     jsonb NOT NULL DEFAULT '{}',
  status      text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'trial')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX weddings_slug_idx ON weddings (slug);
CREATE INDEX weddings_status_idx ON weddings (status);

-- Link users (admins) to a wedding. NULL = super admin.
ALTER TABLE users ADD COLUMN wedding_id integer REFERENCES weddings(id) ON DELETE CASCADE;
CREATE INDEX users_wedding_idx ON users (wedding_id);

-- Scope all data to a wedding.
ALTER TABLE rsvps         ADD COLUMN wedding_id integer REFERENCES weddings(id) ON DELETE CASCADE;
ALTER TABLE media         ADD COLUMN wedding_id integer REFERENCES weddings(id) ON DELETE CASCADE;
ALTER TABLE guest_uploads ADD COLUMN wedding_id integer REFERENCES weddings(id) ON DELETE CASCADE;

CREATE INDEX rsvps_wedding_idx         ON rsvps (wedding_id, created_at DESC);
CREATE INDEX media_wedding_idx         ON media (wedding_id);
CREATE INDEX guest_uploads_wedding_idx ON guest_uploads (wedding_id, status, id DESC);

-- Migrate the existing single wedding into the new table.
-- The old settings row becomes wedding slug = 'default'.
INSERT INTO weddings (slug, content, status)
SELECT 'default', value, 'active'
FROM settings WHERE key = 'site'
ON CONFLICT (slug) DO NOTHING;

-- Assign existing data to the default wedding.
UPDATE rsvps         SET wedding_id = (SELECT id FROM weddings WHERE slug = 'default') WHERE wedding_id IS NULL;
UPDATE media         SET wedding_id = (SELECT id FROM weddings WHERE slug = 'default') WHERE wedding_id IS NULL;
UPDATE guest_uploads SET wedding_id = (SELECT id FROM weddings WHERE slug = 'default') WHERE wedding_id IS NULL;
UPDATE users         SET wedding_id = (SELECT id FROM weddings WHERE slug = 'default') WHERE wedding_id IS NULL;
