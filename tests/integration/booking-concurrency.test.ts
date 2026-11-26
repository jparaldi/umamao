import { afterEach, describe, expect, it } from 'vitest';
import type { DbQueryRunner, QueryResultRow } from '../../src/server/db/client';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import { addAvailabilitySlot } from '../../src/server/services/availabilityService';
import {
  createBookingRequest,
  decideBooking,
  listCustomerBookings,
  listProfessionalBookings,
  saveBookingCompletion,
} from '../../src/server/services/bookingService';
import { postgresTestUrl, withPostgresConnections } from './postgres-fixture';

function pauseAfterBookingLock(db: DbClient) {
  let markLocked!: () => void;
  let resume!: () => void;
  const locked = new Promise<void>((resolve) => { markLocked = resolve; });
  const released = new Promise<void>((resolve) => { resume = resolve; });
  const client: DbClient = {
    ...db,
    transaction: <T>(fn: (tx: DbQueryRunner) => Promise<T>) =>
      db.transaction((tx) => fn({
        ...tx,
        async query<Row extends QueryResultRow>(sql: string, params?: unknown[]) {
          const result = await tx.query<Row>(sql, params);
          if (sql.includes('FOR UPDATE OF b')) {
            markLocked();
            await released;
          }
          return result;
        },
      })),
  };
  return { client, locked, resume };
}

describe('server/services/bookingService (real PostgreSQL & concurrency)', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  async function setupFixture(connection?: DbClient) {
    const setupDb = connection ?? await createMemoryDb();
    if (!connection) db = setupDb;
    await applySchema(setupDb);
    const now = new Date('2026-11-25T15:00:00Z');

    const customerA = await registerUser(setupDb, {
      name: 'Cliente A',
      email: 'ca@test.com',
      password: 'password123',
      role: 'customer',
    });
    const customerB = await registerUser(setupDb, {
      name: 'Cliente B',
      email: 'cb@test.com',
      password: 'password123',
      role: 'customer',
    });
    const pro = await registerUser(setupDb, {
      name: 'Carla Pro',
      email: 'carla@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Limpeza residencial completa.',
      serviceRegion: 'Pinheiros, SP',
      phoneWhatsapp: '11999998888',
      categories: ['cleaning'],
    });
    const otherPro = await registerUser(setupDb, {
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
      setupDb,
      pro.user,
      { startsAt: '2026-11-27T12:00:00Z', endsAt: '2026-11-27T15:00:00Z' },
      now,
    );

    return { db: setupDb, now, customerA: customerA.user, customerB: customerB.user, pro: pro.user, otherPro: otherPro.user, slot };
  }

  it.skipIf(!postgresTestUrl).each(['report first', 'confirm first', 'report rolls back'])(
    'uses the saved result in PostgreSQL when %s',
    async (order) => {
      await withPostgresConnections(async (first, second) => {
        const { now, customerA, pro, slot } = await setupFixture(first);
        const { id } = await createBookingRequest(first, customerA, {
          professionalId: pro.id, slotId: slot.id, categoryId: 'cleaning',
        }, now);
        await decideBooking(first, pro, id, 'accept', undefined, now);
        const atEnd = () => new Date(slot.endsAt);
        if (order === 'report rolls back') {
          await first.exec(`ALTER TABLE bookings ADD CONSTRAINT test_report_rollback CHECK (completion_reported_at IS NULL)`);
        }
        const hold = pauseAfterBookingLock(first);
        const reportFirst = order !== 'confirm first';
        const firstOutcome = saveBookingCompletion(
          hold.client, reportFirst ? pro : customerA, id, reportFirst ? 'report' : 'confirm', atEnd,
        ).then((value) => ({ value }), (error) => ({ error }));
        const lock = await Promise.race([hold.locked.then(() => 'locked'), firstOutcome]);
        expect(lock).toBe('locked');
        const secondOutcome = saveBookingCompletion(
          second, reportFirst ? customerA : pro, id, reportFirst ? 'confirm' : 'report', atEnd,
        ).then((value) => ({ value }), (error) => ({ error }));
        try {
          await expect.poll(async () => {
            const { rows } = await first.query<{ waiting: boolean }>(`
              SELECT EXISTS (
                SELECT 1 FROM pg_stat_activity
                WHERE wait_event_type = 'Lock' AND query LIKE '%FOR UPDATE OF b%'
                  AND pid <> pg_backend_pid()
              ) AS waiting
            `);
            return rows[0]?.waiting;
          }).toBe(true);
        } finally {
          hold.resume();
        }
        const reported = { id, completionReportedAt: slot.endsAt, completedAt: null };
        if (order === 'confirm first') {
          expect(await firstOutcome).toMatchObject({ error: { status: 409 } });
          expect(await secondOutcome).toEqual({ value: reported });
        } else if (order === 'report rolls back') {
          expect(await firstOutcome).toHaveProperty('error');
          expect(await secondOutcome).toMatchObject({ error: { status: 409 } });
        } else {
          expect(await firstOutcome).toEqual({ value: reported });
          const completed = { ...reported, completedAt: slot.endsAt };
          expect(await secondOutcome).toEqual({ value: completed });
          expect(await Promise.all([
            saveBookingCompletion(first, pro, id, 'report', atEnd),
            saveBookingCompletion(second, pro, id, 'report', atEnd),
            saveBookingCompletion(first, customerA, id, 'confirm', atEnd),
            saveBookingCompletion(second, customerA, id, 'confirm', atEnd),
          ])).toEqual([completed, completed, completed, completed]);
        }
      });
    },
  );

  it('requires the assigned professional and requesting customer, in order at the slot end', async () => {
    const { db: conn, now, customerA, customerB, pro, otherPro, slot } = await setupFixture();
    const booking = await createBookingRequest(conn, customerA, {
      professionalId: pro.id, slotId: slot.id, categoryId: 'cleaning',
    }, now);
    await decideBooking(conn, pro, booking.id, 'accept', undefined, now);
    const end = new Date(slot.endsAt);
    const before = new Date(end.getTime() - 1);
    const after = new Date(end.getTime() + 1000);

    await expect(saveBookingCompletion(conn, pro, booking.id, 'report', () => before))
      .rejects.toMatchObject({ status: 409 });
    await expect(saveBookingCompletion(conn, pro, booking.id, 'confirm', () => end))
      .rejects.toMatchObject({ status: 403 });
    await expect(saveBookingCompletion(conn, otherPro, booking.id, 'report', () => end))
      .rejects.toMatchObject({ status: 404 });
    await expect(saveBookingCompletion(conn, customerA, booking.id, 'confirm', () => end))
      .rejects.toMatchObject({ status: 409 });
    await expect(saveBookingCompletion(conn, customerB, booking.id, 'confirm', () => end))
      .rejects.toMatchObject({ status: 404 });

    expect((await listProfessionalBookings(conn, pro, before))[0]?.canReportCompletion).toBe(false);
    expect((await listProfessionalBookings(conn, pro, end))[0]?.canReportCompletion).toBe(true);
    const report = { id: booking.id, completionReportedAt: end.toISOString(), completedAt: null };
    expect(await Promise.all([
      saveBookingCompletion(conn, pro, booking.id, 'report', () => end),
      saveBookingCompletion(conn, pro, booking.id, 'report', () => after),
    ])).toEqual([report, report]);
    expect((await listCustomerBookings(conn, customerA, end))[0]?.whatsappUrl).toContain('wa.me/');
    expect((await listProfessionalBookings(conn, pro, end))[0]?.canReportCompletion).toBe(false);

    await conn.exec(`ALTER TABLE bookings ADD CONSTRAINT test_failed_confirm CHECK (completed_at IS NULL)`);
    await expect(saveBookingCompletion(conn, customerA, booking.id, 'confirm', () => after))
      .rejects.toThrow(/test_failed_confirm/);
    expect((await listCustomerBookings(conn, customerA, end))[0]).toMatchObject(report);
    await conn.exec('ALTER TABLE bookings DROP CONSTRAINT test_failed_confirm');

    const done = { ...report, completedAt: after.toISOString() };
    expect(await saveBookingCompletion(conn, customerA, booking.id, 'confirm', () => after)).toEqual(done);
    expect(await saveBookingCompletion(conn, customerA, booking.id, 'confirm', () => end)).toEqual(done);
    expect(await saveBookingCompletion(conn, pro, booking.id, 'report', () => after)).toEqual(done);
    expect((await listCustomerBookings(conn, customerA, end))[0]).toMatchObject({
      ...done, status: 'confirmed', slotId: slot.id, whatsappUrl: null,
    });
  });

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
