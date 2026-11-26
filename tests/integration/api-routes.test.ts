import { randomBytes, randomUUID } from 'node:crypto';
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

    const readBookings = async (cookie: string) => {
      const response = await bookingsGet(new Request('http://localhost/api/bookings', { headers: { cookie } }));
      expect(response.status).toBe(200);
      return (await response.json()).bookings;
    };
    expect(myBookingsJson.bookings[0]).toMatchObject({ completionReportedAt: null, completedAt: null });
    expect(detailJson.professional).not.toHaveProperty('phoneWhatsapp');
    expect(detailJson.professional).not.toHaveProperty('whatsappUrl');
    await db.query('UPDATE bookings SET completion_reported_at = NOW() WHERE id = $1', [booking.id]);
    const [waiting] = await readBookings(customerCookie);
    expect(waiting).toMatchObject({
      completionReportedAt: expect.any(String),
      completedAt: null,
      whatsappUrl: expect.stringContaining('5511999990101'),
    });
    const [professionalBooking] = await readBookings(proCookie);
    expect(professionalBooking.completionReportedAt).toBe(waiting.completionReportedAt);
    expect(professionalBooking).not.toHaveProperty('whatsappUrl');
    expect(professionalBooking).not.toHaveProperty('customerPhone');

    await db.query("UPDATE professional_profiles SET phone_whatsapp = 'sem número' WHERE user_id = $1", [proId]);
    expect((await readBookings(customerCookie))[0]).toMatchObject({ id: booking.id, whatsappUrl: null });
    await db.query("UPDATE professional_profiles SET phone_whatsapp = '5511999990101' WHERE user_id = $1", [proId]);
    await db.query('UPDATE bookings SET completed_at = completion_reported_at WHERE id = $1', [booking.id]);
    expect((await readBookings(customerCookie))[0]).toMatchObject({
      completedAt: waiting.completionReportedAt,
      whatsappUrl: null,
    });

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

  it('enforces closeout input, session, ownership, and allowed booking states', async () => {
    const { POST: completionPost } = await import('../../src/app/api/bookings/[id]/completion/route');
    async function signIn(email: string, password: string) {
      const response = await loginPost(new Request('http://localhost/api/auth/login', {
        method: 'POST', body: JSON.stringify({ email, password }),
      }));
      expect(response.status).toBe(200);
      return extractCookieHeader(response);
    }
    const { id: professional, email } = DEMO_PROFESSIONALS[0]!;
    const proCookie = await signIn(email, ephemeralDemoPass);
    const otherProCookie = await signIn(DEMO_PROFESSIONALS[1]!.email, ephemeralDemoPass);
    const response = await registerPost(new Request('http://localhost/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'Cliente Teste', email: 'closeout@example.com', password: 'password123', role: 'customer' }),
    }));
    expect(response.status).toBe(201);
    const customerCookie = extractCookieHeader(response);
    const { rows: [{ id: customer }] } = await db.query<{ id: string }>(
      "SELECT id FROM users WHERE email = 'closeout@example.com'",
    );
    const slot = randomUUID();
    await db.query(`
      INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
      VALUES ($1, $2, '2020-01-01T10:00:00Z', '2020-01-01T11:00:00Z')
    `, [slot, professional]);
    const call = (
      id: string, action: string, cookie = '',
    ) => completionPost(new Request(`http://localhost/api/bookings/${id}/completion`, {
      method: 'POST', headers: { cookie }, body: JSON.stringify({ action }),
    }), { params: Promise.resolve({ id }) });

    const acceptedId = randomUUID();
    await db.query(`
      INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status)
      VALUES ($1, $2, $3, $4, 'cleaning', 'confirmed')
    `, [acceptedId, customer, professional, slot]);
    expect((await call(acceptedId, 'report')).status).toBe(401);
    expect((await call('invalid', 'report', proCookie)).status).toBe(400);
    expect((await call(acceptedId, 'invalid', proCookie)).status).toBe(400);
    expect((await call(acceptedId, 'report', customerCookie)).status).toBe(403);
    expect((await call(acceptedId, 'report', otherProCookie)).status).toBe(404);
    expect((await call(randomUUID(), 'report', proCookie)).status).toBe(404);
    expect((await call(acceptedId, 'confirm', customerCookie)).status).toBe(409);

    for (const status of ['pending', 'refused', 'expired']) {
      const id = randomUUID();
      await db.query(`
        INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status)
        VALUES ($1, $2, $3, $4, 'cleaning', $5)
      `, [id, customer, professional, slot, status]);
      expect((await call(id, 'report', proCookie)).status).toBe(409);
      expect((await call(id, 'confirm', customerCookie)).status).toBe(409);
      const { rows } = await db.query(
        'SELECT status, completion_reported_at, completed_at FROM bookings WHERE id = $1', [id],
      );
      expect(rows).toEqual([{ status, completion_reported_at: null, completed_at: null }]);
    }

    const report = await call(acceptedId, 'report', proCookie);
    expect(report.status).toBe(200);
    const { booking } = await report.json();
    expect(booking).toEqual({ id: acceptedId, completionReportedAt: expect.any(String), completedAt: null });
    const confirmation = await call(acceptedId, 'confirm', customerCookie);
    expect(confirmation.status).toBe(200);
    const done = await confirmation.json();
    expect(done.booking).toEqual({ ...booking, completedAt: expect.any(String) });
    expect(await (await call(acceptedId, 'report', proCookie)).json()).toEqual(done);
  });

  it('exposes /api/health with database status and safe 503 reporting on DB failure', async () => {
    const { GET: healthGet } = await import('../../src/app/api/health/route');
    const okRes = await healthGet();
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get('cache-control')).toBe('no-store');
    expect(await okRes.json()).toEqual({ status: 'ok', database: 'pglite' });

    setGlobalDbForTesting(Promise.reject(new Error('connect failed postgres://user:supersecret@host:6543/postgres')));
    const failRes = await healthGet();
    expect(failRes.status).toBe(503);
    const failBody = await failRes.json();
    expect(failBody).toEqual({ status: 'error', error: 'Banco de dados indisponível.' });
    expect(JSON.stringify(failBody)).not.toContain('supersecret');
  });
});
