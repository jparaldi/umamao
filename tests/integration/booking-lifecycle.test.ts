import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import { addAvailabilitySlot } from '../../src/server/services/availabilityService';
import {
  createBookingRequest,
  decideBooking,
  listCustomerBookings,
  saveBookingCompletion,
} from '../../src/server/services/bookingService';
import {
  confirmBookingCompletion,
  createBookingChangeRequest,
  createBookingReview,
  decideBookingChangeRequest,
  proposeBookingCompletion,
} from '../../src/server/services/bookingLifecycleService';
import { listMyNotifications } from '../../src/server/services/notificationService';

describe('booking lifecycle (real PostgreSQL)', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  async function setup() {
    db = await createMemoryDb();
    await applySchema(db);
    const now = new Date('2026-11-25T15:00:00Z');
    const customer = await registerUser(db, {
      name: 'Cliente',
      email: 'cliente@test.com',
      password: 'password123',
      role: 'customer',
    });
    const otherCustomer = await registerUser(db, {
      name: 'Outro cliente',
      email: 'outro@test.com',
      password: 'password123',
      role: 'customer',
    });
    const professional = await registerUser(db, {
      name: 'Carla',
      email: 'carla@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Limpeza residencial detalhada.',
      serviceRegion: 'Pinheiros',
      phoneWhatsapp: '11999990101',
      categories: ['cleaning'],
    });
    const otherProfessional = await registerUser(db, {
      name: 'Rafael',
      email: 'rafael@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Serviços elétricos residenciais.',
      serviceRegion: 'Moema',
      phoneWhatsapp: '11999990102',
      categories: ['electrical'],
    });
    const firstSlot = await addAvailabilitySlot(
      db,
      professional.user,
      { startsAt: '2026-11-27T12:00:00Z', endsAt: '2026-11-27T14:00:00Z' },
      now,
    );
    const secondSlot = await addAvailabilitySlot(
      db,
      professional.user,
      { startsAt: '2026-11-28T12:00:00Z', endsAt: '2026-11-28T14:00:00Z' },
      now,
    );
    const targetSlot = await addAvailabilitySlot(
      db,
      professional.user,
      { startsAt: '2026-11-29T12:00:00Z', endsAt: '2026-11-29T14:00:00Z' },
      now,
    );
    const foreignSlot = await addAvailabilitySlot(
      db,
      otherProfessional.user,
      { startsAt: '2026-11-29T12:00:00Z', endsAt: '2026-11-29T14:00:00Z' },
      now,
    );
    return {
      db,
      now,
      customer: customer.user,
      otherCustomer: otherCustomer.user,
      professional: professional.user,
      otherProfessional: otherProfessional.user,
      firstSlot,
      secondSlot,
      targetSlot,
      foreignSlot,
    };
  }

  async function confirmedBooking(
    conn: DbClient,
    customer: Awaited<ReturnType<typeof registerUser>>['user'],
    professional: Awaited<ReturnType<typeof registerUser>>['user'],
    slotId: string,
    now: Date,
  ) {
    const request = await createBookingRequest(
      conn,
      customer,
      { professionalId: professional.id, slotId, categoryId: 'cleaning' },
      now,
    );
    expect(await listMyNotifications(conn, professional)).toEqual(
      expect.arrayContaining([expect.objectContaining({ title: 'Novo pedido de agendamento' })]),
    );
    await decideBooking(conn, professional, request.id, 'accept', undefined, now);
    expect(await listMyNotifications(conn, customer)).toMatchObject([
      { title: 'Agendamento confirmado' },
    ]);
    return request.id;
  }

  it('lets the customer request a cancellation or reschedule and applies professional decisions atomically', async () => {
    const { db: conn, now, customer, professional, firstSlot, targetSlot } = await setup();
    const bookingId = await confirmedBooking(conn, customer, professional, firstSlot.id, now);

    await expect(
      createBookingChangeRequest(conn, professional, bookingId, { type: 'cancel' }, now),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      createBookingChangeRequest(
        conn,
        customer,
        bookingId,
        { type: 'reschedule', targetSlotId: 'not-a-uuid' },
        now,
      ),
    ).rejects.toMatchObject({ status: 400 });

    const change = await createBookingChangeRequest(
      conn,
      customer,
      bookingId,
      { type: 'reschedule', targetSlotId: targetSlot.id },
      now,
    );
    expect(change.status).toBe('pending');
    await expect(
      createBookingChangeRequest(conn, customer, bookingId, { type: 'cancel' }, now),
    ).rejects.toMatchObject({ status: 409 });
    await expect(
      decideBookingChangeRequest(conn, customer, change.id, 'accept', undefined, now),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      decideBookingChangeRequest(conn, professional, change.id, 'accept', undefined, now),
    ).resolves.toMatchObject({ status: 'accepted' });

    const row = await conn.query<{ availability_slot_id: string; status: string }>(
      `SELECT availability_slot_id, status FROM bookings WHERE id = $1`,
      [bookingId],
    );
    expect(row.rows[0]).toEqual({ availability_slot_id: targetSlot.id, status: 'confirmed' });
    const customerBookings = await listCustomerBookings(conn, customer, now);
    expect(customerBookings[0]).toMatchObject({
      status: 'confirmed',
      slotId: targetSlot.id,
      pendingChangeRequest: null,
    });
    expect(customerBookings[0]?.whatsappUrl).toContain('https://wa.me/');
    await expect(
      decideBookingChangeRequest(conn, professional, change.id, 'refuse', undefined, now),
    ).rejects.toMatchObject({ status: 409 });

    const lateCancellation = await createBookingChangeRequest(
      conn,
      customer,
      bookingId,
      { type: 'cancel' },
      now,
    );
    const afterAppointmentStart = new Date('2026-11-29T12:01:00Z');
    await expect(
      decideBookingChangeRequest(
        conn,
        professional,
        lateCancellation.id,
        'accept',
        undefined,
        afterAppointmentStart,
      ),
    ).rejects.toMatchObject({ status: 409 });
    await expect(
      decideBookingChangeRequest(
        conn,
        professional,
        lateCancellation.id,
        'refuse',
        undefined,
        afterAppointmentStart,
      ),
    ).resolves.toMatchObject({ status: 'refused' });
  });

  it('prevents competing reschedules and leaves the losing confirmed booking unchanged', async () => {
    const { db: conn, now, customer, otherCustomer, professional, firstSlot, secondSlot, targetSlot } =
      await setup();
    const firstBooking = await confirmedBooking(conn, customer, professional, firstSlot.id, now);
    const secondBooking = await confirmedBooking(conn, otherCustomer, professional, secondSlot.id, now);
    const firstChange = await createBookingChangeRequest(
      conn,
      customer,
      firstBooking,
      { type: 'reschedule', targetSlotId: targetSlot.id },
      now,
    );
    const secondChange = await createBookingChangeRequest(
      conn,
      otherCustomer,
      secondBooking,
      { type: 'reschedule', targetSlotId: targetSlot.id },
      now,
    );

    const results = await Promise.allSettled([
      decideBookingChangeRequest(conn, professional, firstChange.id, 'accept', undefined, now),
      decideBookingChangeRequest(conn, professional, secondChange.id, 'accept', undefined, now),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);
    const confirmedRows = await conn.query<{ availability_slot_id: string }>(
      `SELECT availability_slot_id FROM bookings
        WHERE id = ANY($1::uuid[]) AND status = 'confirmed'`,
      [[firstBooking, secondBooking]],
    );
    expect(confirmedRows.rows.filter((row) => row.availability_slot_id === targetSlot.id)).toHaveLength(1);
    expect(confirmedRows.rows).toHaveLength(2);
    const customerBookings = await listCustomerBookings(conn, customer, now);
    const customerSlots = customerBookings.find((booking) => booking.id === firstBooking)?.candidateSlots;
    expect(customerSlots).toHaveLength(1);
    expect(customerSlots?.[0]?.id).not.toBe(targetSlot.id);
  });

  it('requires mutual completion before allowing one customer review and updates rating aggregates', async () => {
    const { db: conn, now, customer, otherCustomer, professional, firstSlot } = await setup();
    const bookingId = await confirmedBooking(conn, customer, professional, firstSlot.id, now);

    await expect(
      createBookingReview(conn, customer, bookingId, { rating: 5, text: 'Excelente trabalho.' }, now),
    ).rejects.toMatchObject({ status: 409 });
    await expect(
      proposeBookingCompletion(conn, customer, bookingId, now),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      proposeBookingCompletion(conn, professional, bookingId, now),
    ).rejects.toMatchObject({ status: 409 });

    const afterService = new Date('2026-11-27T15:00:00Z');
    await expect(
      proposeBookingCompletion(conn, professional, bookingId, afterService),
    ).resolves.toMatchObject({ status: 'completion_pending' });
    await expect(
      confirmBookingCompletion(conn, otherCustomer, bookingId, afterService),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      confirmBookingCompletion(conn, customer, bookingId, afterService),
    ).resolves.toMatchObject({ status: 'completed' });
    await expect(
      createBookingReview(conn, customer, bookingId, { rating: 5, text: '  Excelente trabalho.  ' }, afterService),
    ).resolves.toMatchObject({ rating: 5, text: 'Excelente trabalho.' });
    await expect(
      createBookingReview(conn, customer, bookingId, { rating: 4, text: '' }, afterService),
    ).rejects.toMatchObject({ status: 409 });
    await expect(
      createBookingReview(conn, customer, bookingId, { rating: 6 }, afterService),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      createBookingReview(conn, customer, bookingId, { rating: 5, text: 'x'.repeat(1001) }, afterService),
    ).rejects.toMatchObject({ status: 400 });

    const aggregate = await conn.query<{ rating_average: string; rating_count: number }>(
      `SELECT rating_average, rating_count FROM professional_profiles WHERE user_id = $1`,
      [professional.id],
    );
    expect(aggregate.rows[0]).toEqual({ rating_average: '5.0', rating_count: 1 });
  });

  it('allows reviews after milestone completion and blocks change requests once reported', async () => {
    const { db: conn, now, customer, professional, firstSlot } = await setup();
    const bookingId = await confirmedBooking(conn, customer, professional, firstSlot.id, now);
    const afterService = new Date('2026-11-27T15:00:00Z');

    await saveBookingCompletion(conn, professional, bookingId, 'report', () => afterService);
    await expect(
      createBookingChangeRequest(conn, customer, bookingId, { type: 'cancel' }, now),
    ).rejects.toMatchObject({ status: 409 });
    await expect(
      createBookingReview(conn, customer, bookingId, { rating: 5 }, afterService),
    ).rejects.toMatchObject({ status: 409 });

    await saveBookingCompletion(conn, customer, bookingId, 'confirm', () => afterService);
    await expect(
      createBookingReview(conn, customer, bookingId, { rating: 4, text: 'Ótimo!' }, afterService),
    ).resolves.toMatchObject({ rating: 4, text: 'Ótimo!' });
  });

  it('does not allow reschedule requests for another professional’s slot', async () => {
    const { db: conn, now, customer, professional, firstSlot, foreignSlot } = await setup();
    const bookingId = await confirmedBooking(conn, customer, professional, firstSlot.id, now);
    await expect(
      createBookingChangeRequest(
        conn,
        customer,
        bookingId,
        { type: 'reschedule', targetSlotId: foreignSlot.id },
        now,
      ),
    ).rejects.toMatchObject({ status: 400 });
  });
});
