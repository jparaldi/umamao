import { randomBytes } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { POST as loginPost } from '../../src/app/api/auth/login/route';
import { POST as logoutPost } from '../../src/app/api/auth/logout/route';
import { GET as meGet } from '../../src/app/api/auth/me/route';
import { POST as registerPost } from '../../src/app/api/auth/register/route';
import { GET as availabilityGet, POST as availabilityPost } from '../../src/app/api/availability/route';
import { POST as decisionPost } from '../../src/app/api/bookings/[id]/decision/route';
import { GET as bookingsGet, POST as bookingsPost } from '../../src/app/api/bookings/route';
import { GET as professionalDetailGet } from '../../src/app/api/professionals/[id]/route';
import { GET as professionalsGet } from '../../src/app/api/professionals/route';
import { createMemoryDb, setGlobalDbForTesting, type DbClient } from '../../src/server/db/client';
import { DEMO_PROFESSIONALS } from '../../src/server/db/seed';

function extractCookieHeader(response: Response): string {
  const raw = response.headers.get('set-cookie') ?? '';
  return raw.split(';')[0] ?? '';
}

describe('HTTP API routes integration (real PostgreSQL)', () => {
  let db: DbClient;
  let ephemeralDemoPass: string;

  beforeEach(async () => {
    ephemeralDemoPass = `test-${randomBytes(8).toString('hex')}`;
    process.env.UMAMAO_DEMO_PASSWORD = ephemeralDemoPass;
    db = await createMemoryDb();
    setGlobalDbForTesting(Promise.resolve(db));
  });

  afterEach(async () => {
    delete process.env.UMAMAO_DEMO_PASSWORD;
    setGlobalDbForTesting(undefined);
    await db.close();
  });

  it('enforces auth boundaries and completes discovery -> booking -> acceptance -> WhatsApp via HTTP', async () => {
    // 1. Unauthenticated protected calls fail with 401
    const unauthBookings = await bookingsGet(new Request('http://localhost/api/bookings'));
    expect(unauthBookings.status).toBe(401);
    const unauthAvail = await availabilityGet(new Request('http://localhost/api/availability'));
    expect(unauthAvail.status).toBe(401);

    // 2. Public discovery returns seeded demo professionals without private fields
    const searchRes = await professionalsGet(
      new Request('http://localhost/api/professionals?category=cleaning&location=Pinheiros'),
    );
    expect(searchRes.status).toBe(200);
    const searchJson = (await searchRes.json()) as { professionals: Array<{ id: string; isDemo: boolean }> };
    expect(searchJson.professionals).toHaveLength(1);
    const proId = searchJson.professionals[0]!.id;
    expect(searchJson.professionals[0]!.isDemo).toBe(true);

    // 3. Public profile returns available slots
    const detailRes = await professionalDetailGet(
      new Request(`http://localhost/api/professionals/${proId}`),
      { params: Promise.resolve({ id: proId }) },
    );
    expect(detailRes.status).toBe(200);
    const detailJson = (await detailRes.json()) as {
      professional: { availableSlots: Array<{ id: string }> };
    };
    const slotId = detailJson.professional.availableSlots[0]!.id;

    // 4. Register new customer and capture HttpOnly cookie
    const regRes = await registerPost(
      new Request('http://localhost/api/auth/register', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: 'Beatriz Almeida',
          email: 'bia@example.com',
          password: 'password123',
          role: 'customer',
        }),
      }),
    );
    expect(regRes.status).toBe(201);
    const setCookie = regRes.headers.get('set-cookie') ?? '';
    expect(setCookie.toLowerCase()).toContain('httponly');
    const customerCookie = extractCookieHeader(regRes);

    // Customer cannot create availability slots (403)
    const forbiddenAvail = await availabilityPost(
      new Request('http://localhost/api/availability', {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: customerCookie },
        body: JSON.stringify({
          startsAt: '2026-12-10T12:00:00Z',
          endsAt: '2026-12-10T14:00:00Z',
        }),
      }),
    );
    expect(forbiddenAvail.status).toBe(403);

    // 5. Customer submits booking request (pending)
    const createBookingRes = await bookingsPost(
      new Request('http://localhost/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: customerCookie },
        body: JSON.stringify({
          professionalId: proId,
          slotId,
          categoryId: 'cleaning',
          notes: 'Limpeza de cozinha e sala',
        }),
      }),
    );
    expect(createBookingRes.status).toBe(201);
    const { booking } = (await createBookingRes.json()) as { booking: { id: string; status: string } };
    expect(booking.status).toBe('pending');

    // Customer cannot self-approve (403)
    const selfApprove = await decisionPost(
      new Request(`http://localhost/api/bookings/${booking.id}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: customerCookie },
        body: JSON.stringify({ decision: 'accept' }),
      }),
      { params: Promise.resolve({ id: booking.id }) },
    );
    expect(selfApprove.status).toBe(403);

    // 6. Demo professional logs in and accepts booking
    const proLoginRes = await loginPost(
      new Request('http://localhost/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: DEMO_PROFESSIONALS[0]!.email,
          password: ephemeralDemoPass,
        }),
      }),
    );
    expect(proLoginRes.status).toBe(200);
    const proCookie = extractCookieHeader(proLoginRes);

    const acceptRes = await decisionPost(
      new Request(`http://localhost/api/bookings/${booking.id}/decision`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie: proCookie },
        body: JSON.stringify({ decision: 'accept' }),
      }),
      { params: Promise.resolve({ id: booking.id }) },
    );
    expect(acceptRes.status).toBe(200);

    // 7. Customer sees confirmed booking with pre-filled WhatsApp handoff link
    const myBookingsRes = await bookingsGet(
      new Request('http://localhost/api/bookings', { headers: { cookie: customerCookie } }),
    );
    expect(myBookingsRes.status).toBe(200);
    const myBookingsJson = (await myBookingsRes.json()) as {
      bookings: Array<{ id: string; status: string; whatsappUrl: string | null }>;
    };
    expect(myBookingsJson.bookings[0]?.status).toBe('confirmed');
    expect(myBookingsJson.bookings[0]?.whatsappUrl).toContain('https://wa.me/5511999990101?text=');

    // 8. Logout invalidates session
    const logoutRes = await logoutPost(
      new Request('http://localhost/api/auth/logout', {
        method: 'POST',
        headers: { cookie: customerCookie },
      }),
    );
    expect(logoutRes.status).toBe(200);
    const meAfterLogout = await meGet(
      new Request('http://localhost/api/auth/me', { headers: { cookie: customerCookie } }),
    );
    expect(await meAfterLogout.json()).toEqual({ user: null });
  });
});
