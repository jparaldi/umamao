import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { POST as changeDecisionPost } from '../../src/app/api/booking-change-requests/[id]/decision/route';
import { POST as changeRequestPost } from '../../src/app/api/bookings/[id]/change-requests/route';
import { POST as completionPost } from '../../src/app/api/bookings/[id]/completion/route';
import { POST as completionConfirmPost } from '../../src/app/api/bookings/[id]/completion/confirm/route';
import { POST as reviewPost } from '../../src/app/api/bookings/[id]/reviews/route';
import { SESSION_COOKIE_NAME } from '../../src/server/auth/session';
import { createMemoryDb, setGlobalDbForTesting, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import { addAvailabilitySlot } from '../../src/server/services/availabilityService';
import { createBookingRequest, decideBooking } from '../../src/server/services/bookingService';

describe('booking lifecycle HTTP API', () => {
  let db: DbClient;
  let customerCookie: string;
  let professionalCookie: string;
  let customerId: string;
  let professionalId: string;
  let now: Date;

  beforeEach(async () => {
    db = await createMemoryDb();
    await applySchema(db);
    setGlobalDbForTesting(Promise.resolve(db));
    now = new Date();
    const customer = await registerUser(db, {
      name: 'Ana',
      email: 'ana@test.com',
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
    customerCookie = `${SESSION_COOKIE_NAME}=${customer.sessionToken}`;
    professionalCookie = `${SESSION_COOKIE_NAME}=${professional.sessionToken}`;
    customerId = customer.user.id;
    professionalId = professional.user.id;
  });

  afterEach(async () => {
    setGlobalDbForTesting(undefined);
    await db.close();
  });

  it('runs cancellation, mutual completion, and one-review workflows through authenticated routes', async () => {
    const firstStart = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    const secondStart = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);
    const firstSlot = await addAvailabilitySlot(
      db,
      { id: professionalId, role: 'professional', name: 'Carla', email: 'carla@test.com', isDemo: false },
      {
        startsAt: firstStart.toISOString(),
        endsAt: new Date(firstStart.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      },
      now,
    );
    const secondSlot = await addAvailabilitySlot(
      db,
      { id: professionalId, role: 'professional', name: 'Carla', email: 'carla@test.com', isDemo: false },
      {
        startsAt: secondStart.toISOString(),
        endsAt: new Date(secondStart.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      },
      now,
    );
    const customer = {
      id: customerId,
      role: 'customer' as const,
      name: 'Ana',
      email: 'ana@test.com',
      isDemo: false,
    };
    const professional = {
      id: professionalId,
      role: 'professional' as const,
      name: 'Carla',
      email: 'carla@test.com',
      isDemo: false,
    };

    const firstBooking = await createBookingRequest(
      db,
      customer,
      { professionalId, slotId: firstSlot.id, categoryId: 'cleaning' },
      now,
    );
    await decideBooking(db, professional, firstBooking.id, 'accept', undefined, now);
    const changeCreated = await changeRequestPost(
      new Request(`http://localhost/api/bookings/${firstBooking.id}/change-requests`, {
        method: 'POST',
        headers: { cookie: customerCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'cancel' }),
      }),
      { params: Promise.resolve({ id: firstBooking.id }) },
    );
    expect(changeCreated.status).toBe(201);
    const { changeRequest } = (await changeCreated.json()) as { changeRequest: { id: string } };
    const cancellationAccepted = await changeDecisionPost(
      new Request(`http://localhost/api/booking-change-requests/${changeRequest.id}/decision`, {
        method: 'POST',
        headers: { cookie: professionalCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ decision: 'accept' }),
      }),
      { params: Promise.resolve({ id: changeRequest.id }) },
    );
    expect(cancellationAccepted.status).toBe(200);
    expect(
      await db.query(`SELECT status FROM bookings WHERE id = $1`, [firstBooking.id]),
    ).toMatchObject({ rows: [{ status: 'cancelled' }] });

    const secondBooking = await createBookingRequest(
      db,
      customer,
      { professionalId, slotId: secondSlot.id, categoryId: 'cleaning' },
      now,
    );
    await decideBooking(db, professional, secondBooking.id, 'accept', undefined, now);
    await db.query(
      `UPDATE availability_slots SET starts_at = $2, ends_at = $3 WHERE id = $1`,
      [
        secondSlot.id,
        new Date(now.getTime() - 3 * 60 * 60 * 1000).toISOString(),
        new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
      ],
    );

    const proposed = await completionPost(
      new Request(`http://localhost/api/bookings/${secondBooking.id}/completion`, {
        method: 'POST',
        headers: { cookie: professionalCookie },
      }),
      { params: Promise.resolve({ id: secondBooking.id }) },
    );
    expect(proposed.status).toBe(200);
    const confirmed = await completionConfirmPost(
      new Request(`http://localhost/api/bookings/${secondBooking.id}/completion/confirm`, {
        method: 'POST',
        headers: { cookie: customerCookie },
      }),
      { params: Promise.resolve({ id: secondBooking.id }) },
    );
    expect(confirmed.status).toBe(200);

    const reviewed = await reviewPost(
      new Request(`http://localhost/api/bookings/${secondBooking.id}/reviews`, {
        method: 'POST',
        headers: { cookie: customerCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ rating: 5, text: 'Excelente atendimento.' }),
      }),
      { params: Promise.resolve({ id: secondBooking.id }) },
    );
    expect(reviewed.status).toBe(201);
    const duplicate = await reviewPost(
      new Request(`http://localhost/api/bookings/${secondBooking.id}/reviews`, {
        method: 'POST',
        headers: { cookie: customerCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ rating: 5 }),
      }),
      { params: Promise.resolve({ id: secondBooking.id }) },
    );
    expect(duplicate.status).toBe(409);
  });
});
