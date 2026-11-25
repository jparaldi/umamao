# Data Model: MVP Marketplace, Accounts, and Booking Flow

## PostgreSQL Tables

1. `users`
   - `id UUID PRIMARY KEY`
   - `name TEXT NOT NULL`
   - `email TEXT NOT NULL UNIQUE` (normalized lowercase)
   - `password_hash TEXT NOT NULL` (`scrypt$salt$hash`)
   - `role TEXT NOT NULL CHECK (role IN ('customer', 'professional'))`
   - `is_demo BOOLEAN NOT NULL DEFAULT FALSE`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`

2. `sessions`
   - `token_hash TEXT PRIMARY KEY` (SHA-256 hex of opaque cookie token)
   - `user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`
   - `expires_at TIMESTAMPTZ NOT NULL`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`

3. `professional_profiles`
   - `user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE`
   - `bio TEXT NOT NULL`
   - `service_region TEXT NOT NULL`
   - `phone_whatsapp TEXT NOT NULL` (private; never returned in public search/profile queries)
   - `categories TEXT[] NOT NULL` (validated against `INITIAL_CATEGORIES`)
   - `rating_average NUMERIC(2,1) CHECK (rating_average IS NULL OR (rating_average >= 1.0 AND rating_average <= 5.0))`
   - `rating_count INTEGER NOT NULL DEFAULT 0 CHECK (rating_count >= 0)`
   - `is_demo BOOLEAN NOT NULL DEFAULT FALSE`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`

4. `availability_slots`
   - `id UUID PRIMARY KEY`
   - `professional_id UUID NOT NULL REFERENCES professional_profiles(user_id) ON DELETE CASCADE`
   - `starts_at TIMESTAMPTZ NOT NULL`
   - `ends_at TIMESTAMPTZ NOT NULL`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `CHECK (ends_at > starts_at)`

5. `bookings`
   - `id UUID PRIMARY KEY`
   - `customer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE`
   - `professional_id UUID NOT NULL REFERENCES professional_profiles(user_id) ON DELETE CASCADE`
   - `availability_slot_id UUID NOT NULL REFERENCES availability_slots(id) ON DELETE RESTRICT`
   - `category_id TEXT NOT NULL`
   - `notes TEXT NOT NULL DEFAULT ''`
   - `status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'refused', 'expired'))`
   - `decision_reason TEXT`
   - `decided_at TIMESTAMPTZ`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - **Partial unique index:** `CREATE UNIQUE INDEX bookings_one_confirmed_slot_idx ON bookings (availability_slot_id) WHERE status = 'confirmed';`
