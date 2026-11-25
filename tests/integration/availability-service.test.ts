import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import {
  addAvailabilitySlot,
  deleteAvailabilitySlot,
  listMyAvailability,
} from '../../src/server/services/availabilityService';

describe('server/services/availabilityService', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('enforces professional role, prevents overlap, and enforces slot ownership on delete', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const now = new Date('2026-11-25T15:00:00Z');

    const customer = await registerUser(db, {
      name: 'Cliente',
      email: 'c@test.com',
      password: 'password123',
      role: 'customer',
    });
    const proA = await registerUser(db, {
      name: 'Pro A',
      email: 'proa@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Serviços elétricos residenciais.',
      serviceRegion: 'Pinheiros',
      phoneWhatsapp: '11999991111',
      categories: ['electrical'],
    });
    const proB = await registerUser(db, {
      name: 'Pro B',
      email: 'prob@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Serviços hidráulicos residenciais.',
      serviceRegion: 'Moema',
      phoneWhatsapp: '11999992222',
      categories: ['plumbing'],
    });

    // Customer cannot add availability
    await expect(
      addAvailabilitySlot(
        db,
        customer.user,
        { startsAt: '2026-11-26T12:00:00Z', endsAt: '2026-11-26T14:00:00Z' },
        now,
      ),
    ).rejects.toMatchObject({ status: 403 });

    const created = await addAvailabilitySlot(
      db,
      proA.user,
      { startsAt: '2026-11-26T12:00:00Z', endsAt: '2026-11-26T14:00:00Z' },
      now,
    );

    // Overlapping slot rejected
    await expect(
      addAvailabilitySlot(
        db,
        proA.user,
        { startsAt: '2026-11-26T13:00:00Z', endsAt: '2026-11-26T15:00:00Z' },
        now,
      ),
    ).rejects.toMatchObject({ status: 409 });

    // Other professional cannot delete proA's slot
    await expect(deleteAvailabilitySlot(db, proB.user, created.id)).rejects.toMatchObject({
      status: 404,
    });

    expect(await listMyAvailability(db, proA.user)).toHaveLength(1);
    await deleteAvailabilitySlot(db, proA.user, created.id);
    expect(await listMyAvailability(db, proA.user)).toHaveLength(0);
  });
});
