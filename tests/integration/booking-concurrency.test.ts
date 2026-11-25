import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import { addAvailabilitySlot } from '../../src/server/services/availabilityService';
import {
  createBookingRequest,
  decideBooking,
  listCustomerBookings,
  listProfessionalBookings,
} from '../../src/server/services/bookingService';

describe('server/services/bookingService (real PostgreSQL & concurrency)', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  async function setupFixture() {
    db = await createMemoryDb();
    await applySchema(db);
    const now = new Date('2026-11-25T15:00:00Z');

    const customerA = await registerUser(db, {
      name: 'Cliente A',
      email: 'ca@test.com',
      password: 'password123',
      role: 'customer',
    });
    const customerB = await registerUser(db, {
      name: 'Cliente B',
      email: 'cb@test.com',
      password: 'password123',
      role: 'customer',
    });
    const pro = await registerUser(db, {
      name: 'Carla Pro',
      email: 'carla@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Limpeza residencial completa.',
      serviceRegion: 'Pinheiros, SP',
      phoneWhatsapp: '11999998888',
      categories: ['cleaning'],
    });
    const otherPro = await registerUser(db, {
      name: 'Outro Pro',
      email: 'outro@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Eletricista residencial.',
      serviceRegion: 'Moema, SP',
      phoneWhatsapp: '11988887777',
      categories: ['electrical'],
    });
    const slot = await addAvailabilitySlot(
      db,
      pro.user,
      { startsAt: '2026-11-27T12:00:00Z', endsAt: '2026-11-27T15:00:00Z' },
      now,
    );

    return { db, now, customerA: customerA.user, customerB: customerB.user, pro: pro.user, otherPro: otherPro.user, slot };
  }

  it('prevents double-confirmed bookings under competing concurrent confirmations and gates WhatsApp', async () => {
    const { db: conn, now, customerA, customerB, pro, otherPro, slot } = await setupFixture();

    const reqA = await createBookingRequest(
      conn,
      customerA,
      { professionalId: pro.id, slotId: slot.id, categoryId: 'cleaning', notes: 'Apartamento 2 quartos' },
      now,
    );
    const reqB = await createBookingRequest(
      conn,
      customerB,
      { professionalId: pro.id, slotId: slot.id, categoryId: 'cleaning' },
      now,
    );

    // Pending bookings do NOT expose WhatsApp URL
    const pendingList = await listCustomerBookings(conn, customerA, now);
    expect(pendingList[0]?.status).toBe('pending');
    expect(pendingList[0]?.whatsappUrl).toBeNull();

    // Unauthorized actors cannot decide
    await expect(decideBooking(conn, customerA, reqA.id, 'accept', undefined, now)).rejects.toMatchObject({ status: 403 });
    await expect(decideBooking(conn, otherPro, reqA.id, 'accept', undefined, now)).rejects.toMatchObject({ status: 403 });

    // Competing concurrent confirmations on the same slot: exactly 1 succeeds, 1 conflicts
    const outcomes = await Promise.allSettled([
      decideBooking(conn, pro, reqA.id, 'accept', undefined, now),
      decideBooking(conn, pro, reqB.id, 'accept', undefined, now),
    ]);

    const fulfilled = outcomes.filter((o) => o.status === 'fulfilled');
    const rejected = outcomes.filter((o) => o.status === 'rejected');
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    // Exactly one confirmed booking in PostgreSQL
    const confirmedInDb = await conn.query<{ id: string }>(
      `SELECT id FROM bookings WHERE availability_slot_id = $1 AND status = 'confirmed'`,
      [slot.id],
    );
    expect(confirmedInDb.rows).toHaveLength(1);

    // Winning customer gets WhatsApp URL; losing customer sees refused and NO WhatsApp URL
    const [listA, listB] = await Promise.all([
      listCustomerBookings(conn, customerA, now),
      listCustomerBookings(conn, customerB, now),
    ]);
    const winner = listA[0]?.status === 'confirmed' ? listA[0] : listB[0];
    const loser = listA[0]?.status === 'confirmed' ? listB[0] : listA[0];

    expect(winner?.status).toBe('confirmed');
    expect(winner?.whatsappUrl).toContain('https://wa.me/5511999998888?text=');
    expect(winner?.whatsappUrl).toContain(encodeURIComponent('Faxina e limpeza residencial'));
    expect(loser?.status).toBe('refused');
    expect(loser?.whatsappUrl).toBeNull();
  });

  it('supports refusal and automatically expires unanswered pending requests after 48h', async () => {
    const { db: conn, now, customerA, customerB, pro, slot } = await setupFixture();

    const reqA = await createBookingRequest(
      conn,
      customerA,
      { professionalId: pro.id, slotId: slot.id, categoryId: 'cleaning' },
      now,
    );
    const refused = await decideBooking(conn, pro, reqA.id, 'refuse', 'Sem disponibilidade nesta região.', now);
    expect(refused.status).toBe('refused');

    const reqB = await createBookingRequest(
      conn,
      customerB,
      { professionalId: pro.id, slotId: slot.id, categoryId: 'cleaning' },
      now,
    );
    const after49h = new Date(now.getTime() + 49 * 60 * 60 * 1000);
    await expect(decideBooking(conn, pro, reqB.id, 'accept', undefined, after49h)).rejects.toMatchObject({
      status: 409,
    });

    const proList = await listProfessionalBookings(conn, pro, after49h);
    expect(proList.find((b) => b.id === reqB.id)?.status).toBe('expired');
  });
});
