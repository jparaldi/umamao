import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import { getProfessionalDashboardSummary } from '../../src/server/services/professionalDashboardService';

describe('server/services/professionalDashboardService', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('counts current availability and requests without counting stale pending requests', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const now = new Date('2026-11-25T15:00:00Z');
    const customer = await registerUser(db, {
      name: 'Cliente',
      email: 'cliente@test.com',
      password: 'password123',
      role: 'customer',
    });
    const professional = await registerUser(db, {
      name: 'Profissional',
      email: 'pro@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Serviços elétricos residenciais.',
      serviceRegion: 'Centro, São Paulo',
      phoneWhatsapp: '11999991111',
      categories: ['electrical'],
    });

    const confirmedSlotId = randomUUID();
    const availableSlotId = randomUUID();
    await db.query(
      `INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
       VALUES ($1, $3, $4, $5), ($2, $3, $6, $7)`,
      [
        confirmedSlotId,
        availableSlotId,
        professional.user.id,
        '2026-11-27T12:00:00Z',
        '2026-11-27T14:00:00Z',
        '2026-11-28T12:00:00Z',
        '2026-11-28T14:00:00Z',
      ],
    );
    await db.query(
      `INSERT INTO bookings
        (id, customer_id, professional_id, availability_slot_id, category_id, status, created_at)
       VALUES
        ($1, $2, $3, $4, 'electrical', 'confirmed', $7),
        ($5, $2, $3, $4, 'electrical', 'pending', $7),
        ($6, $2, $3, $4, 'electrical', 'pending', $8)`,
      [
        randomUUID(),
        customer.user.id,
        professional.user.id,
        confirmedSlotId,
        randomUUID(),
        randomUUID(),
        now.toISOString(),
        new Date(now.getTime() - 49 * 60 * 60 * 1000).toISOString(),
      ],
    );

    await expect(
      getProfessionalDashboardSummary(db, customer.user, now),
    ).rejects.toMatchObject({ status: 403 });
    await expect(getProfessionalDashboardSummary(db, professional.user, now)).resolves.toEqual({
      availableSlots: 1,
      pendingRequests: 1,
      confirmedBookings: 1,
    });
  });
});
