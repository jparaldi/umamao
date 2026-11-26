import { randomUUID } from 'node:crypto';
import {
  BOOKING_PENDING_EXPIRY_HOURS,
  BOOKING_PAGE_SIZE,
  canReportCompletion,
  canTransitionBookingStatus,
  formatBookingDateTimeBr,
  isBookingExpired,
  validateBookingNotes,
  type BookingCompletion,
  type BookingCompletionAction,
  type BookingStatus,
} from '../../domain/booking';
import { findCategoryById } from '../../domain/categories';
import { buildWhatsAppBookingUrl, InvalidWhatsAppPhoneError } from '../../domain/whatsapp';
import type { AuthenticatedUser } from '../auth/session';
import type { DbClient, DbQueryRunner } from '../db/client';
import { AppError, isPgUniqueViolation } from './errors';

export interface CustomerBookingItem extends BookingCompletion {
  id: string;
  professionalId: string;
  professionalName: string;
  professionalRegion: string;
  professionalIsDemo: boolean;
  categoryId: string;
  categoryName: string;
  slotId: string;
  startsAt: string;
  endsAt: string;
  notes: string;
  status: BookingStatus;
  decisionReason: string | null;
  createdAt: string;
  decidedAt: string | null;
  whatsappUrl: string | null;
}

export interface ProfessionalBookingItem extends BookingCompletion {
  id: string;
  customerId: string;
  customerName: string;
  categoryId: string;
  categoryName: string;
  slotId: string;
  startsAt: string;
  endsAt: string;
  notes: string;
  status: BookingStatus;
  decisionReason: string | null;
  createdAt: string;
  decidedAt: string | null;
  canReportCompletion: boolean;
}

type CompletionColumns = {
  completion_reported_at: Date | string | null;
  completed_at: Date | string | null;
};

function bookingCompletion(row: CompletionColumns): BookingCompletion {
  return {
    completionReportedAt: row.completion_reported_at === null ? null : new Date(row.completion_reported_at).toISOString(),
    completedAt: row.completed_at === null ? null : new Date(row.completed_at).toISOString(),
  };
}

async function expireStalePendingBookings(runner: DbQueryRunner, now: Date): Promise<void> {
  const cutoff = new Date(now.getTime() - BOOKING_PENDING_EXPIRY_HOURS * 60 * 60 * 1000);
  await runner.query(
    `UPDATE bookings b
        SET status = 'expired',
            decision_reason = 'Solicitação expirada sem resposta no prazo.',
            decided_at = $1
       FROM availability_slots s
      WHERE b.availability_slot_id = s.id
        AND b.status = 'pending'
        AND (b.created_at < $2 OR s.starts_at <= $1)`,
    [now.toISOString(), cutoff.toISOString()],
  );
}

export async function createBookingRequest(
  db: DbClient,
  user: AuthenticatedUser,
  input: { professionalId: string; slotId: string; categoryId: string; notes?: string },
  now: Date = new Date(),
): Promise<{ id: string; status: 'pending' }> {
  if (user.role !== 'customer') {
    throw new AppError(403, 'Apenas clientes podem solicitar agendamentos.');
  }

  const category = findCategoryById(input.categoryId);
  if (!category) {
    throw new AppError(400, 'Categoria de serviço inválida.');
  }

  const notesResult = validateBookingNotes(input.notes);
  if (!notesResult.ok) {
    throw new AppError(400, notesResult.error);
  }

  const bookingId = randomUUID();
  await db.transaction(async (tx) => {
    await expireStalePendingBookings(tx, now);

    const profRes = await tx.query<{ categories: string[] }>(
      `SELECT categories FROM professional_profiles WHERE user_id = $1`,
      [input.professionalId],
    );
    const prof = profRes.rows[0];
    if (!prof) {
      throw new AppError(404, 'Profissional não encontrado.');
    }
    if (!prof.categories.includes(category.id)) {
      throw new AppError(400, 'Este profissional não oferece a categoria selecionada.');
    }

    const slotRes = await tx.query<{ id: string; starts_at: Date | string }>(
      `SELECT id, starts_at FROM availability_slots
        WHERE id = $1 AND professional_id = $2`,
      [input.slotId, input.professionalId],
    );
    const slot = slotRes.rows[0];
    if (!slot) {
      throw new AppError(404, 'Horário não encontrado para este profissional.');
    }
    if (new Date(slot.starts_at).getTime() <= now.getTime()) {
      throw new AppError(409, 'Este horário já passou e não está mais disponível.');
    }

    const confirmedRes = await tx.query<{ id: string }>(
      `SELECT id FROM bookings WHERE availability_slot_id = $1 AND status = 'confirmed' LIMIT 1`,
      [input.slotId],
    );
    if (confirmedRes.rows.length > 0) {
      throw new AppError(409, 'Este horário já foi confirmado e não está mais disponível.');
    }

    const duplicatePending = await tx.query<{ id: string }>(
      `SELECT id FROM bookings
        WHERE availability_slot_id = $1 AND customer_id = $2 AND status = 'pending'
        LIMIT 1`,
      [input.slotId, user.id],
    );
    if (duplicatePending.rows.length > 0) {
      throw new AppError(409, 'Você já possui uma solicitação pendente para este horário.');
    }

    await tx.query(
      `INSERT INTO bookings
        (id, customer_id, professional_id, availability_slot_id, category_id, notes, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7)`,
      [bookingId, user.id, input.professionalId, input.slotId, category.id, notesResult.value, now.toISOString()],
    );
  });

  return { id: bookingId, status: 'pending' };
}

export async function decideBooking(
  db: DbClient,
  user: AuthenticatedUser,
  bookingId: string,
  decision: 'accept' | 'refuse',
  reason?: string,
  now: Date = new Date(),
): Promise<{ id: string; status: 'confirmed' | 'refused' }> {
  if (user.role !== 'professional') {
    throw new AppError(403, 'Apenas o profissional responsável pode decidir esta solicitação.');
  }

  const trimmedReason = (reason ?? '').trim().slice(0, 200) || null;
  const targetStatus: 'confirmed' | 'refused' = decision === 'accept' ? 'confirmed' : 'refused';

  try {
    return await db.transaction(async (tx) => {
      const bookingRes = await tx.query<{
        id: string;
        professional_id: string;
        availability_slot_id: string;
        status: BookingStatus;
        created_at: Date | string;
        starts_at: Date | string;
        ends_at: Date | string;
      }>(
        `SELECT b.id, b.professional_id, b.availability_slot_id, b.status, b.created_at, s.starts_at, s.ends_at
           FROM bookings b
           JOIN availability_slots s ON s.id = b.availability_slot_id
          WHERE b.id = $1
          FOR UPDATE OF b`,
        [bookingId],
      );

      const booking = bookingRes.rows[0];
      if (!booking) {
        throw new AppError(404, 'Solicitação não encontrada.');
      }
      if (booking.professional_id !== user.id) {
        throw new AppError(403, 'Você não tem permissão para decidir esta solicitação.');
      }

      if (
        booking.status === 'pending' &&
        isBookingExpired(new Date(booking.created_at), new Date(booking.starts_at), now)
      ) {
        await tx.query(
          `UPDATE bookings
              SET status = 'expired',
                  decision_reason = 'Solicitação expirada sem resposta no prazo.',
                  decided_at = $2
            WHERE id = $1`,
          [booking.id, now.toISOString()],
        );
        throw new AppError(409, 'Esta solicitação expirou e não pode mais ser decidida.');
      }

      if (!canTransitionBookingStatus(booking.status, targetStatus)) {
        throw new AppError(409, 'Esta solicitação já foi decidida anteriormente.');
      }

      if (targetStatus === 'refused') {
        await tx.query(
          `UPDATE bookings
              SET status = 'refused',
                  decision_reason = $2,
                  decided_at = $3
            WHERE id = $1`,
          [booking.id, trimmedReason, now.toISOString()],
        );
        return { id: booking.id, status: 'refused' };
      }

      // Lock the slot and check for any overlapping confirmed booking for this professional
      await tx.query(`SELECT id FROM availability_slots WHERE id = $1 FOR UPDATE`, [
        booking.availability_slot_id,
      ]);

      const overlapRes = await tx.query<{ id: string }>(
        `SELECT b.id
           FROM bookings b
           JOIN availability_slots s ON s.id = b.availability_slot_id
          WHERE b.professional_id = $1
            AND b.status = 'confirmed'
            AND s.starts_at < $3
            AND s.ends_at > $2
          LIMIT 1`,
        [user.id, new Date(booking.starts_at).toISOString(), new Date(booking.ends_at).toISOString()],
      );

      if (overlapRes.rows.length > 0) {
        throw new AppError(409, 'Este horário já conflita com outro agendamento confirmado.');
      }

      await tx.query(
        `UPDATE bookings
            SET status = 'confirmed',
                decision_reason = NULL,
                decided_at = $2
          WHERE id = $1`,
        [booking.id, now.toISOString()],
      );

      // Mark competing pending requests on the same slot as refused so customers get clear status
      await tx.query(
        `UPDATE bookings
            SET status = 'refused',
                decision_reason = 'Horário confirmado para outra solicitação.',
                decided_at = $3
          WHERE availability_slot_id = $1
            AND id <> $2
            AND status = 'pending'`,
        [booking.availability_slot_id, booking.id, now.toISOString()],
      );

      return { id: booking.id, status: 'confirmed' };
    });
  } catch (error) {
    if (isPgUniqueViolation(error)) {
      throw new AppError(409, 'Este horário já foi confirmado para outra solicitação.');
    }
    throw error;
  }
}

export async function saveBookingCompletion(
  db: DbClient,
  user: AuthenticatedUser,
  id: string,
  action: BookingCompletionAction,
  clock: () => Date = () => new Date(),
): Promise<BookingCompletion & { id: string }> {
  const isReport = action === 'report';
  if (user.role !== (isReport ? 'professional' : 'customer')) {
    throw new AppError(403, 'Sua conta não pode realizar esta ação.');
  }

  return db.transaction(async (tx) => {
    await tx.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    const ownerColumn = isReport ? 'b.professional_id' : 'b.customer_id';
    const { rows: [booking] } = await tx.query<CompletionColumns & {
      status: BookingStatus;
      ends_at: Date | string;
    }>(
      `SELECT b.status, b.completion_reported_at, b.completed_at, s.ends_at
         FROM bookings b
         JOIN availability_slots s ON s.id = b.availability_slot_id
        WHERE b.id = $1 AND ${ownerColumn} = $2
        FOR UPDATE OF b`,
      [id, user.id],
    );
    if (!booking) throw new AppError(404, 'Solicitação não encontrada.');
    if (booking.status !== 'confirmed') {
      throw new AppError(409, 'Este agendamento não está confirmado.');
    }
    const completion = bookingCompletion(booking);
    if (isReport ? completion.completionReportedAt : completion.completedAt) {
      return { id, ...completion };
    }
    const now = clock();
    if (isReport && !canReportCompletion({ ...completion, status: booking.status, endsAt: booking.ends_at }, now)) {
      throw new AppError(409, 'Você pode informar a conclusão após o término do horário agendado.');
    }
    if (!isReport && !completion.completionReportedAt) {
      throw new AppError(409, 'Aguarde o profissional informar que o serviço foi realizado.');
    }
    // Keep the recorded milestones ordered if the server clock moves backward.
    const reportedAt = completion.completionReportedAt;
    const savedAt = reportedAt && now < new Date(reportedAt) ? reportedAt : now.toISOString();
    const column = isReport ? 'completion_reported_at' : 'completed_at';
    const { rows: [updated] } = await tx.query<CompletionColumns>(
      `UPDATE bookings SET ${column} = $1 WHERE id = $2 RETURNING completion_reported_at, completed_at`,
      [savedAt, id],
    );
    return { id, ...bookingCompletion(updated) };
  });
}

export async function listCustomerBookings(
  db: DbClient,
  user: AuthenticatedUser,
  now: Date = new Date(),
  page?: number,
): Promise<CustomerBookingItem[]> {
  if (user.role !== 'customer') {
    throw new AppError(403, 'Apenas clientes podem consultar Meus pedidos.');
  }

  await expireStalePendingBookings(db, now);

  const result = await db.query<{
    id: string;
    professional_id: string;
    professional_name: string;
    service_region: string;
    phone_whatsapp: string;
    professional_is_demo: boolean;
    category_id: string;
    slot_id: string;
    starts_at: Date | string;
    ends_at: Date | string;
    notes: string;
    status: BookingStatus;
    decision_reason: string | null;
    created_at: Date | string;
    decided_at: Date | string | null;
  } & CompletionColumns>(
    `SELECT
       b.id,
       b.professional_id,
       u.name AS professional_name,
       p.service_region,
       p.phone_whatsapp,
       p.is_demo AS professional_is_demo,
       b.category_id,
       b.availability_slot_id AS slot_id,
       s.starts_at,
       s.ends_at,
       b.notes,
       b.status,
       b.decision_reason,
       b.created_at,
       b.decided_at,
       b.completion_reported_at,
       b.completed_at
     FROM bookings b
     JOIN professional_profiles p ON p.user_id = b.professional_id
     JOIN users u ON u.id = p.user_id
     JOIN availability_slots s ON s.id = b.availability_slot_id
     WHERE b.customer_id = $1
     ORDER BY b.created_at DESC, b.id DESC
     LIMIT $2 OFFSET $3`,
    [
      user.id,
      page === undefined ? BOOKING_PAGE_SIZE : BOOKING_PAGE_SIZE + 1,
      ((page ?? 1) - 1) * BOOKING_PAGE_SIZE,
    ],
  );

  return result.rows.map((row) => {
    const categoryName = findCategoryById(row.category_id)?.name ?? row.category_id;
    const startsAtIso = new Date(row.starts_at).toISOString();
    let whatsappUrl: string | null = null;
    if (row.status === 'confirmed' && row.completed_at === null) {
      try {
        whatsappUrl = buildWhatsAppBookingUrl({
          professionalPhone: row.phone_whatsapp,
          professionalName: row.professional_name,
          serviceName: categoryName,
          scheduledDate: formatBookingDateTimeBr(startsAtIso),
          status: 'confirmed',
        });
      } catch (error) {
        if (!(error instanceof InvalidWhatsAppPhoneError)) throw error;
      }
    }

    return {
      id: row.id,
      professionalId: row.professional_id,
      professionalName: row.professional_name,
      professionalRegion: row.service_region,
      professionalIsDemo: Boolean(row.professional_is_demo),
      categoryId: row.category_id,
      categoryName,
      slotId: row.slot_id,
      startsAt: startsAtIso,
      endsAt: new Date(row.ends_at).toISOString(),
      notes: row.notes,
      status: row.status,
      decisionReason: row.decision_reason,
      createdAt: new Date(row.created_at).toISOString(),
      decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
      ...bookingCompletion(row),
      whatsappUrl,
    };
  });
}

export async function listProfessionalBookings(
  db: DbClient,
  user: AuthenticatedUser,
  now: Date = new Date(),
  page?: number,
): Promise<ProfessionalBookingItem[]> {
  if (user.role !== 'professional') {
    throw new AppError(403, 'Apenas profissionais podem acessar solicitações recebidas.');
  }

  await expireStalePendingBookings(db, now);

  const result = await db.query<{
    id: string;
    customer_id: string;
    customer_name: string;
    category_id: string;
    slot_id: string;
    starts_at: Date | string;
    ends_at: Date | string;
    notes: string;
    status: BookingStatus;
    decision_reason: string | null;
    created_at: Date | string;
    decided_at: Date | string | null;
  } & CompletionColumns>(
    `SELECT
       b.id,
       b.customer_id,
       u.name AS customer_name,
       b.category_id,
       b.availability_slot_id AS slot_id,
       s.starts_at,
       s.ends_at,
       b.notes,
       b.status,
       b.decision_reason,
       b.created_at,
       b.decided_at,
       b.completion_reported_at,
       b.completed_at
     FROM bookings b
     JOIN users u ON u.id = b.customer_id
     JOIN availability_slots s ON s.id = b.availability_slot_id
     WHERE b.professional_id = $1
     ORDER BY (b.status = 'pending') DESC, b.created_at DESC, b.id DESC
     LIMIT $2 OFFSET $3`,
    [
      user.id,
      page === undefined ? BOOKING_PAGE_SIZE : BOOKING_PAGE_SIZE + 1,
      ((page ?? 1) - 1) * BOOKING_PAGE_SIZE,
    ],
  );

  return result.rows.map((row) => {
    const completion = bookingCompletion(row);
    return {
      id: row.id,
      customerId: row.customer_id,
      customerName: row.customer_name,
      categoryId: row.category_id,
      categoryName: findCategoryById(row.category_id)?.name ?? row.category_id,
      slotId: row.slot_id,
      startsAt: new Date(row.starts_at).toISOString(),
      endsAt: new Date(row.ends_at).toISOString(),
      notes: row.notes,
      status: row.status,
      decisionReason: row.decision_reason,
      createdAt: new Date(row.created_at).toISOString(),
      decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
      ...completion,
      canReportCompletion: canReportCompletion({ ...completion, status: row.status, endsAt: row.ends_at }, now),
    };
  });
}
