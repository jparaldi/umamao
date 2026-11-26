import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { postgresTestUrl, withPostgresConnections } from './postgres-fixture';

async function createLegacyBooking(db: DbClient) {
  await applySchema(db);
  await db.exec(`
    ALTER TABLE bookings DROP COLUMN IF EXISTS completed_at;
    ALTER TABLE bookings DROP COLUMN IF EXISTS completion_reported_at;
  `);
  const [customer, professional, slot, booking] = Array.from({ length: 4 }, () => randomUUID());
  await db.query(`
    INSERT INTO users (id, name, email, password_hash, role) VALUES
      ($1, 'Legado', 'legacy@test.com', 'hash', 'customer'),
      ($2, 'Pro', 'legacy-pro@test.com', 'hash', 'professional')
  `, [customer, professional]);
  await db.query(`
    INSERT INTO professional_profiles (user_id, bio, service_region, phone_whatsapp, categories)
    VALUES ($1, 'Limpeza residencial', 'SP', '11999998888', ARRAY['cleaning'])
  `, [professional]);
  await db.query(`
    INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
    VALUES ($1, $2, '2020-01-01T10:00:00Z', '2020-01-01T11:00:00Z')
  `, [slot, professional]);
  await db.query(`
    INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status, decided_at)
    VALUES ($1, $2, $3, $4, 'cleaning', 'confirmed', '2020-01-01T09:00:00Z')
  `, [booking, customer, professional, slot]);
  return { booking, slot };
}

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

  it('upgrades a legacy booking and enforces both completion milestones', async () => {
    db = await createMemoryDb();
    const { booking, slot } = await createLegacyBooking(db);

    await applySchema(db);
    await applySchema(db);
    const result = await db.query('SELECT * FROM bookings WHERE id = $1', [booking]);
    expect(result.rows[0]).toMatchObject({
      status: 'confirmed',
      availability_slot_id: slot,
      decided_at: new Date('2020-01-01T09:00:00Z'),
      completion_reported_at: null,
      completed_at: null,
    });
    await expect(db.query('UPDATE bookings SET completed_at = NOW() WHERE id = $1', [booking])).rejects.toThrow(/check/i);
    await expect(db.query("UPDATE bookings SET status = 'refused', completion_reported_at = NOW() WHERE id = $1", [booking]))
      .rejects.toThrow(/check/i);
    await expect(db.query(`
      UPDATE bookings SET completion_reported_at = '2020-01-01T12:00:00Z', completed_at = '2020-01-01T11:00:00Z'
      WHERE id = $1
    `, [booking])).rejects.toThrow(/check/i);
  });

  it('enables Row Level Security on every application table for Supabase PostgREST isolation', async () => {
    db = await createMemoryDb();
    await applySchema(db);

    const { rows } = await db.query<{ relname: string; relrowsecurity: boolean }>(`
      SELECT c.relname, c.relrowsecurity
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = current_schema()
         AND c.relkind = 'r'
       ORDER BY c.relname
    `);

    expect(rows.map((r) => r.relname)).toEqual([
      'availability_slots',
      'booking_change_requests',
      'booking_reviews',
      'bookings',
      'custom_service_requests',
      'favorite_professionals',
      'in_app_notifications',
      'professional_profiles',
      'sessions',
      'users',
    ]);
    expect(rows.every((r) => r.relrowsecurity === true)).toBe(true);
  });

  it.skipIf(!postgresTestUrl).each(['empty', 'legacy'])(
    'initializes an %s schema concurrently from two PostgreSQL connections',
    async (kind) => {
      await withPostgresConnections(async (first, second) => {
        const legacy = kind === 'legacy' ? await createLegacyBooking(first) : undefined;
        await Promise.all([applySchema(first), applySchema(second)]);
        const constraints = await second.query(`
          SELECT conname FROM pg_constraint
           WHERE conrelid = 'bookings'::regclass
             AND conname IN ('bookings_report_requires_acceptance', 'bookings_completion_requires_report')
           ORDER BY conname
        `);
        expect(constraints.rows).toEqual([
          { conname: 'bookings_completion_requires_report' },
          { conname: 'bookings_report_requires_acceptance' },
        ]);
        if (legacy) {
          const { rows } = await second.query(
            'SELECT status, availability_slot_id, completion_reported_at, completed_at FROM bookings WHERE id = $1',
            [legacy.booking],
          );
          expect(rows).toEqual([{
            status: 'confirmed',
            availability_slot_id: legacy.slot,
            completion_reported_at: null,
            completed_at: null,
          }]);
        }
      });
    },
  );
});
