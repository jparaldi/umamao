import type { DbClient } from './client';

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('customer', 'professional')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id);

CREATE TABLE IF NOT EXISTS professional_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  bio TEXT NOT NULL,
  service_region TEXT NOT NULL,
  phone_whatsapp TEXT NOT NULL,
  categories TEXT[] NOT NULL,
  rating_average NUMERIC(2,1) CHECK (rating_average IS NULL OR (rating_average >= 1.0 AND rating_average <= 5.0)),
  rating_count INTEGER NOT NULL DEFAULT 0 CHECK (rating_count >= 0),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS availability_slots (
  id UUID PRIMARY KEY,
  professional_id UUID NOT NULL REFERENCES professional_profiles(user_id) ON DELETE CASCADE,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at > starts_at)
);

CREATE INDEX IF NOT EXISTS availability_slots_prof_start_idx
  ON availability_slots (professional_id, starts_at);

CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY,
  customer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES professional_profiles(user_id) ON DELETE CASCADE,
  availability_slot_id UUID NOT NULL REFERENCES availability_slots(id) ON DELETE RESTRICT,
  category_id TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'refused', 'expired')),
  decision_reason TEXT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS bookings_customer_created_idx ON bookings (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_professional_created_idx ON bookings (professional_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS bookings_one_confirmed_slot_idx
  ON bookings (availability_slot_id)
  WHERE status = 'confirmed';

CREATE TABLE IF NOT EXISTS favorite_professionals (
  customer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES professional_profiles(user_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (customer_id, professional_id)
);

CREATE INDEX IF NOT EXISTS favorite_professionals_customer_created_idx
  ON favorite_professionals (customer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS custom_service_requests (
  id UUID PRIMARY KEY,
  customer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES professional_profiles(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 4 AND 100),
  details TEXT NOT NULL CHECK (char_length(details) BETWEEN 10 AND 1000),
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'refused')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS custom_service_requests_customer_created_idx
  ON custom_service_requests (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS custom_service_requests_professional_created_idx
  ON custom_service_requests (professional_id, created_at DESC);
`;

export async function applySchema(db: DbClient): Promise<void> {
  await db.exec(SCHEMA_SQL);
}
