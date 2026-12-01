-- Initial schema.

CREATE TABLE users (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  token_version integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Key/value JSON documents. 'site' holds all editable site content.
CREATE TABLE settings (
  key        text PRIMARY KEY,
  value      jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Admin media library (images, videos, audio).
CREATE TABLE media (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind          text NOT NULL CHECK (kind IN ('image', 'video', 'audio')),
  path          text NOT NULL,
  original_name text NOT NULL,
  mime          text NOT NULL,
  size          bigint NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX media_kind_idx ON media (kind);

CREATE TABLE rsvps (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text NOT NULL,
  attending   text NOT NULL CHECK (attending IN ('yes', 'no')),
  guests      integer NOT NULL DEFAULT 1 CHECK (guests BETWEEN 0 AND 20),
  phone       text NOT NULL DEFAULT '',
  wish        text NOT NULL DEFAULT '',
  wish_status text NOT NULL DEFAULT 'approved' CHECK (wish_status IN ('pending', 'approved', 'rejected')),
  ip          text NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX rsvps_created_idx ON rsvps (created_at DESC);
CREATE INDEX rsvps_wish_status_idx ON rsvps (wish_status) WHERE wish <> '';

-- Photos / videos uploaded by guests from the public site.
CREATE TABLE guest_uploads (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind       text NOT NULL CHECK (kind IN ('image', 'video')),
  path       text NOT NULL,
  mime       text NOT NULL,
  size       bigint NOT NULL,
  sender     text NOT NULL DEFAULT '',
  status     text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  ip         text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX guest_uploads_status_idx ON guest_uploads (status, id DESC);
