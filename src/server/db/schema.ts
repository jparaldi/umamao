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
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'refused', 'expired', 'cancelled', 'completion_pending', 'completed')),
  decision_reason TEXT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS bookings_customer_created_idx ON bookings (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_professional_created_idx ON bookings (professional_id, created_at DESC);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
      FROM pg_constraint c
      JOIN pg_class t ON t.oid = c.conrelid
      JOIN pg_namespace n ON n.oid = t.relnamespace
     WHERE n.nspname = current_schema()
       AND t.relname = 'bookings'
       AND c.conname = 'bookings_status_check'
       AND pg_get_constraintdef(c.oid) LIKE '%completion_pending%'
  ) THEN
    ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_status_check;
    ALTER TABLE bookings ADD CONSTRAINT bookings_status_check
      CHECK (status IN ('pending', 'confirmed', 'refused', 'expired', 'cancelled', 'completion_pending', 'completed'));
  END IF;

  IF NOT EXISTS (
    SELECT 1
      FROM pg_indexes
     WHERE schemaname = current_schema()
       AND tablename = 'bookings'
       AND indexname = 'bookings_one_confirmed_slot_idx'
       AND indexdef LIKE '%completion_pending%'
  ) THEN
    DROP INDEX IF EXISTS bookings_one_confirmed_slot_idx;
    CREATE UNIQUE INDEX bookings_one_confirmed_slot_idx
      ON bookings (availability_slot_id)
      WHERE status IN ('confirmed', 'completion_pending', 'completed');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS booking_change_requests (
  id UUID PRIMARY KEY,
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  request_type TEXT NOT NULL CHECK (request_type IN ('cancel', 'reschedule')),
  proposed_slot_id UUID,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'refused')),
  decision_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_at TIMESTAMPTZ,
  CHECK (
    (request_type = 'cancel' AND proposed_slot_id IS NULL) OR
    (request_type = 'reschedule' AND proposed_slot_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS booking_change_requests_one_pending_idx
  ON booking_change_requests (booking_id)
  WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS booking_change_requests_created_idx
  ON booking_change_requests (booking_id, created_at DESC);

CREATE TABLE IF NOT EXISTS booking_reviews (
  id UUID PRIMARY KEY,
  booking_id UUID NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES professional_profiles(user_id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT NOT NULL DEFAULT '' CHECK (char_length(text) <= 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS booking_reviews_professional_created_idx
  ON booking_reviews (professional_id, created_at DESC);

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS completion_reported_at TIMESTAMPTZ
    CONSTRAINT bookings_report_requires_acceptance CHECK (
      completion_reported_at IS NULL OR status IN ('confirmed', 'completion_pending', 'completed')
    ),
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ
    CONSTRAINT bookings_completion_requires_report CHECK (
      completed_at IS NULL OR (
        status IN ('confirmed', 'completed') AND completion_reported_at IS NOT NULL AND completed_at >= completion_reported_at
      )
    );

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

CREATE TABLE IF NOT EXISTS in_app_notifications (
  id UUID PRIMARY KEY,
  recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 1 AND 240),
  href TEXT NOT NULL CHECK (href LIKE '/%' AND href NOT LIKE '//%'),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS in_app_notifications_recipient_created_idx
  ON in_app_notifications (recipient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS in_app_notifications_unread_idx
  ON in_app_notifications (recipient_id, created_at DESC)
  WHERE is_read = FALSE;

-- Lock down direct PostgREST access (e.g. Supabase anon/authenticated roles) while
-- preserving full server-side access for the PostgreSQL table owner role.
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'users',
    'sessions',
    'professional_profiles',
    'availability_slots',
    'bookings',
    'booking_change_requests',
    'booking_reviews',
    'favorite_professionals',
    'custom_service_requests',
    'in_app_notifications'
  ]
  LOOP
    IF EXISTS (
      SELECT 1
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = current_schema()
         AND c.relname = tbl
         AND NOT c.relrowsecurity
    ) THEN
      EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', current_schema(), tbl);
    END IF;
  END LOOP;
END $$;
`;

export async function applySchema(db: DbClient): Promise<void> {
  await db.transaction(async (tx) => {
    // Serialize both first-time setup and upgrades across application instances.
    await tx.query('SELECT pg_advisory_xact_lock(137765004)');
    await tx.exec(SCHEMA_SQL);
  });
}
