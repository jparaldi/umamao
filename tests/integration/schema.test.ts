import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';

describe('server/db/schema (real PostgreSQL)', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('applies idempotently and enforces unique confirmed booking per slot', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    await applySchema(db);

    const customerA = randomUUID();
    const customerB = randomUUID();
    const proId = randomUUID();
    const slotId = randomUUID();

    await db.query(
      `INSERT INTO users (id, name, email, password_hash, role) VALUES
        ($1, 'Cliente A', 'a@test.com', 'hash', 'customer'),
        ($2, 'Cliente B', 'b@test.com', 'hash', 'customer'),
        ($3, 'Profissional', 'pro@test.com', 'hash', 'professional')`,
      [customerA, customerB, proId],
    );

    await db.query(
      `INSERT INTO professional_profiles (user_id, bio, service_region, phone_whatsapp, categories)
       VALUES ($1, 'Bio completa de teste', 'Pinheiros, SP', '5511999990000', $2)`,
      [proId, ['cleaning']],
    );

    await db.query(
      `INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
       VALUES ($1, $2, '2026-12-01T12:00:00Z', '2026-12-01T14:00:00Z')`,
      [slotId, proId],
    );

    // Multiple pending bookings for the same slot are allowed
    await db.query(
      `INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status)
       VALUES ($1, $2, $3, $4, 'cleaning', 'pending'),
              ($5, $6, $3, $4, 'cleaning', 'pending')`,
      [randomUUID(), customerA, proId, slotId, randomUUID(), customerB],
    );

    // First confirmed booking succeeds
    await db.query(
      `INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status)
       VALUES ($1, $2, $3, $4, 'cleaning', 'confirmed')`,
      [randomUUID(), customerA, proId, slotId],
    );

    // Second confirmed booking on the exact same slot MUST fail at PostgreSQL level
    await expect(
      db.query(
        `INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status)
         VALUES ($1, $2, $3, $4, 'cleaning', 'confirmed')`,
        [randomUUID(), customerB, proId, slotId],
      ),
    ).rejects.toThrow(/unique|duplicate/i);
    await expect(
      db.query(
        `INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status)
         VALUES ($1, $2, $3, $4, 'cleaning', 'completion_pending')`,
        [randomUUID(), customerB, proId, slotId],
      ),
    ).rejects.toThrow(/unique|duplicate/i);
  });

  it('rejects invalid slot windows where ends_at <= starts_at', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const proId = randomUUID();
    await db.query(
      `INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, 'Pro', 'p@t.com', 'h', 'professional')`,
      [proId],
    );
    await db.query(
      `INSERT INTO professional_profiles (user_id, bio, service_region, phone_whatsapp, categories)
       VALUES ($1, 'Bio completa de teste', 'Centro', '5511999990000', $2)`,
      [proId, ['electrical']],
    );

    await expect(
      db.query(
        `INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
         VALUES ($1, $2, '2026-12-01T14:00:00Z', '2026-12-01T12:00:00Z')`,
        [randomUUID(), proId],
      ),
    ).rejects.toThrow(/check/i);
  });
});
