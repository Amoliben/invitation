-- Subscription and registration fields.

ALTER TABLE weddings
  ADD COLUMN owner_name     text NOT NULL DEFAULT '',
  ADD COLUMN owner_email    text NOT NULL DEFAULT '',
  ADD COLUMN owner_phone    text NOT NULL DEFAULT '',
  ADD COLUMN sub_status     text NOT NULL DEFAULT 'unpaid'
                            CHECK (sub_status IN ('unpaid', 'paid', 'suspended')),
  ADD COLUMN sub_paid_at    timestamptz;

CREATE UNIQUE INDEX weddings_owner_email_idx ON weddings (owner_email) WHERE owner_email <> '';

-- Chapa payment transactions
CREATE TABLE chapa_transactions (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  wedding_id  integer NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  tx_ref      text NOT NULL UNIQUE,
  amount      numeric(10,2) NOT NULL,
  currency    text NOT NULL DEFAULT 'ETB',
  status      text NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'success', 'failed')),
  chapa_data  jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chapa_tx_wedding_idx ON chapa_transactions (wedding_id);

-- Mark existing weddings as paid so current users aren't locked out
UPDATE weddings SET sub_status = 'paid', sub_paid_at = now();
