import { randomUUID } from 'node:crypto';
import type { AuthenticatedUser } from '../auth/session';
import type { DbClient } from '../db/client';
import { AppError, isPgUniqueViolation } from './errors';
import { createInAppNotification } from './notificationService';

export type BookingChangeType = 'cancel' | 'reschedule';
export type BookingChangeStatus = 'pending' | 'accepted' | 'refused';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createBookingChangeRequest(
  db: DbClient,
  user: AuthenticatedUser,
  bookingId: string,
  input: { type: BookingChangeType; targetSlotId?: string },
  now: Date = new Date(),
): Promise<{ id: string; status: 'pending' }> {
  if (user.role !== 'customer') {
    throw new AppError(403, 'Apenas o cliente pode solicitar alterações neste agendamento.');
  }
  if (!UUID_PATTERN.test(bookingId)) {
    throw new AppError(404, 'Agendamento não encontrado.');
  }
  if (input.type !== 'cancel' && input.type !== 'reschedule') {
    throw new AppError(400, 'Tipo de solicitação inválido.');
  }
  if (
    (input.type === 'reschedule' &&
      (!input.targetSlotId || !UUID_PATTERN.test(input.targetSlotId))) ||
    (input.type === 'cancel' && input.targetSlotId)
  ) {
    throw new AppError(400, 'Informe um novo horário apenas para solicitações de reagendamento.');
  }

  const id = randomUUID();
  try {
    await db.transaction(async (tx) => {
      const bookingResult = await tx.query<{
        id: string;
        customer_id: string;
        professional_id: string;
        availability_slot_id: string;
        status: string;
        completion_reported_at: Date | string | null;
        starts_at: Date | string;
      }>(
        `SELECT b.id, b.customer_id, b.professional_id, b.availability_slot_id,
                b.status, b.completion_reported_at, s.starts_at
           FROM bookings b
           JOIN availability_slots s ON s.id = b.availability_slot_id
          WHERE b.id = $1
          FOR UPDATE OF b`,
        [bookingId],
      );
      const booking = bookingResult.rows[0];
      if (!booking) {
        throw new AppError(404, 'Agendamento não encontrado.');
      }
      if (booking.customer_id !== user.id) {
        throw new AppError(403, 'Você não tem permissão para alterar este agendamento.');
      }
      if (booking.status !== 'confirmed' || booking.completion_reported_at !== null) {
        throw new AppError(409, 'Só é possível alterar um agendamento confirmado.');
      }
      if (new Date(booking.starts_at).getTime() <= now.getTime()) {
        throw new AppError(409, 'Não é possível alterar um agendamento que já começou.');
      }

      if (input.type === 'reschedule') {
        const target = await tx.query<{
          id: string;
          professional_id: string;
          starts_at: Date | string;
          ends_at: Date | string;
        }>(
          `SELECT id, professional_id, starts_at, ends_at
             FROM availability_slots
            WHERE id = $1
            FOR UPDATE`,
          [input.targetSlotId!],
        );
        const slot = target.rows[0];
        if (
          !slot ||
          slot.professional_id !== booking.professional_id ||
          slot.id === booking.availability_slot_id ||
          new Date(slot.starts_at).getTime() <= now.getTime()
        ) {
          throw new AppError(400, 'Escolha outro horário futuro deste profissional.');
        }
        const conflict = await tx.query<{ id: string }>(
          `SELECT b.id
             FROM bookings b
             JOIN availability_slots s ON s.id = b.availability_slot_id
            WHERE b.professional_id = $1
              AND b.status IN ('confirmed', 'completion_pending', 'completed')
              AND b.id <> $2
              AND s.starts_at < $4
              AND s.ends_at > $3
            LIMIT 1`,
          [
            booking.professional_id,
            booking.id,
            new Date(slot.starts_at).toISOString(),
            new Date(slot.ends_at).toISOString(),
          ],
        );
        if (conflict.rows.length > 0) {
          throw new AppError(409, 'O novo horário não está mais disponível.');
        }
      }

      await tx.query(
        `INSERT INTO booking_change_requests
           (id, booking_id, request_type, proposed_slot_id, status, created_at)
         VALUES ($1, $2, $3, $4, 'pending', $5)`,
        [id, booking.id, input.type, input.targetSlotId ?? null, now.toISOString()],
      );
      await createInAppNotification(tx, {
        recipientId: booking.professional_id,
        title: 'Solicitação de alteração',
        message:
          input.type === 'cancel'
            ? 'Cliente solicitou o cancelamento de um agendamento.'
            : 'Cliente solicitou o reagendamento de um horário.',
        href: '/painel',
      }, now);
    });
  } catch (error) {
    if (isPgUniqueViolation(error)) {
      throw new AppError(409, 'Este agendamento já possui uma solicitação de alteração pendente.');
    }
    throw error;
  }
  return { id, status: 'pending' };
}

export async function decideBookingChangeRequest(
  db: DbClient,
  user: AuthenticatedUser,
  requestId: string,
  decision: 'accept' | 'refuse',
  reason?: string,
  now: Date = new Date(),
): Promise<{ id: string; status: 'accepted' | 'refused' }> {
  if (user.role !== 'professional') {
    throw new AppError(403, 'Apenas o profissional responsável pode decidir esta solicitação.');
  }
  if (!UUID_PATTERN.test(requestId)) {
    throw new AppError(404, 'Solicitação de alteração não encontrada.');
  }
  const trimmedReason = (reason ?? '').trim().slice(0, 200) || null;

  return db.transaction(async (tx) => {
    const result = await tx.query<{
      id: string;
      booking_id: string;
      request_type: BookingChangeType;
      proposed_slot_id: string | null;
      status: BookingChangeStatus;
      professional_id: string;
      customer_id: string;
      booking_status: string;
      booking_starts_at: Date | string;
    }>(
      `SELECT r.id, r.booking_id, r.request_type, r.proposed_slot_id, r.status,
              b.professional_id, b.customer_id, b.status AS booking_status,
              s.starts_at AS booking_starts_at
         FROM booking_change_requests r
         JOIN bookings b ON b.id = r.booking_id
         JOIN availability_slots s ON s.id = b.availability_slot_id
        WHERE r.id = $1
        FOR UPDATE OF r, b`,
      [requestId],
    );
    const change = result.rows[0];
    if (!change) {
      throw new AppError(404, 'Solicitação de alteração não encontrada.');
    }
    if (change.professional_id !== user.id) {
      throw new AppError(403, 'Você não tem permissão para decidir esta solicitação.');
    }
    if (change.status !== 'pending' || change.booking_status !== 'confirmed') {
      throw new AppError(409, 'Esta solicitação não pode mais ser decidida.');
    }
    if (
      decision === 'accept' &&
      new Date(change.booking_starts_at).getTime() <= now.getTime()
    ) {
      throw new AppError(409, 'Não é possível aceitar a alteração depois que o atendimento começou.');
    }

    if (decision === 'accept' && change.request_type === 'reschedule') {
      if (!change.proposed_slot_id) {
        throw new AppError(409, 'O horário proposto não está mais disponível.');
      }
      const target = await tx.query<{
        id: string;
        professional_id: string;
        starts_at: Date | string;
        ends_at: Date | string;
      }>(
        `SELECT id, professional_id, starts_at, ends_at
           FROM availability_slots
          WHERE id = $1
          FOR UPDATE`,
        [change.proposed_slot_id],
      );
      const slot = target.rows[0];
      if (!slot || slot.professional_id !== user.id || new Date(slot.starts_at).getTime() <= now.getTime()) {
        throw new AppError(409, 'O horário proposto não está mais disponível.');
      }
      const conflict = await tx.query<{ id: string }>(
        `SELECT b.id
           FROM bookings b
           JOIN availability_slots s ON s.id = b.availability_slot_id
          WHERE b.professional_id = $1
            AND b.status IN ('confirmed', 'completion_pending', 'completed')
            AND b.id <> $2
            AND s.starts_at < $4
            AND s.ends_at > $3
          LIMIT 1`,
        [
          user.id,
          change.booking_id,
          new Date(slot.starts_at).toISOString(),
          new Date(slot.ends_at).toISOString(),
        ],
      );
      if (conflict.rows.length > 0) {
        throw new AppError(409, 'O novo horário conflita com outro agendamento confirmado.');
      }
      await tx.query(
        `UPDATE bookings SET availability_slot_id = $2, decided_at = $3 WHERE id = $1`,
        [change.booking_id, slot.id, now.toISOString()],
      );
    } else if (decision === 'accept' && change.request_type === 'cancel') {
      await tx.query(
        `UPDATE bookings SET status = 'cancelled', decided_at = $2 WHERE id = $1`,
        [change.booking_id, now.toISOString()],
      );
    }

    const status = decision === 'accept' ? 'accepted' : 'refused';
    await tx.query(
      `UPDATE booking_change_requests
          SET status = $2, decision_reason = $3, decided_at = $4
        WHERE id = $1`,
      [change.id, status, decision === 'refuse' ? trimmedReason : null, now.toISOString()],
    );
    await createInAppNotification(tx, {
      recipientId: change.customer_id,
      title: 'Resposta à alteração do agendamento',
      message:
        status === 'accepted'
          ? change.request_type === 'cancel'
            ? 'O profissional aceitou o cancelamento.'
            : 'O profissional aceitou o reagendamento.'
          : 'O profissional recusou sua solicitação de alteração.',
      href: '/meus-pedidos',
    }, now);
    return { id: change.id, status };
  });
}

export async function proposeBookingCompletion(
  db: DbClient,
  user: AuthenticatedUser,
  bookingId: string,
  now: Date = new Date(),
): Promise<{ id: string; status: 'completion_pending' }> {
  if (user.role !== 'professional') {
    throw new AppError(403, 'Apenas o profissional responsável pode propor a conclusão.');
  }
  if (!UUID_PATTERN.test(bookingId)) {
    throw new AppError(404, 'Agendamento não encontrado.');
  }
  return db.transaction(async (tx) => {
    const result = await tx.query<{
      id: string;
      professional_id: string;
      customer_id: string;
      status: string;
      completion_reported_at: Date | string | null;
      ends_at: Date | string;
    }>(
      `SELECT b.id, b.professional_id, b.customer_id, b.status, b.completion_reported_at, s.ends_at
         FROM bookings b
         JOIN availability_slots s ON s.id = b.availability_slot_id
        WHERE b.id = $1
        FOR UPDATE OF b`,
      [bookingId],
    );
    const booking = result.rows[0];
    if (!booking) {
      throw new AppError(404, 'Agendamento não encontrado.');
    }
    if (booking.professional_id !== user.id) {
      throw new AppError(403, 'Você não tem permissão para concluir este agendamento.');
    }
    if (booking.status !== 'confirmed' || booking.completion_reported_at !== null) {
      throw new AppError(409, 'Só é possível propor a conclusão de um agendamento confirmado.');
    }
    if (new Date(booking.ends_at).getTime() > now.getTime()) {
      throw new AppError(409, 'Aguarde o horário do atendimento terminar antes de propor a conclusão.');
    }
    await tx.query(
      `UPDATE bookings
          SET status = 'completion_pending',
              completion_reported_at = COALESCE(completion_reported_at, $2),
              decided_at = $2
        WHERE id = $1`,
      [booking.id, now.toISOString()],
    );
    await createInAppNotification(tx, {
      recipientId: booking.customer_id,
      title: 'Confirme a conclusão do atendimento',
      message: 'O profissional informou que o atendimento foi concluído.',
      href: '/meus-pedidos',
    }, now);
    return { id: booking.id, status: 'completion_pending' };
  });
}

export async function confirmBookingCompletion(
  db: DbClient,
  user: AuthenticatedUser,
  bookingId: string,
  now: Date = new Date(),
): Promise<{ id: string; status: 'completed' }> {
  if (user.role !== 'customer') {
    throw new AppError(403, 'Apenas o cliente pode confirmar a conclusão.');
  }
  if (!UUID_PATTERN.test(bookingId)) {
    throw new AppError(404, 'Agendamento não encontrado.');
  }
  return db.transaction(async (tx) => {
    const result = await tx.query<{
      id: string;
      customer_id: string;
      professional_id: string;
      status: string;
      completion_reported_at: Date | string | null;
      completed_at: Date | string | null;
    }>(
      `SELECT id, customer_id, professional_id, status, completion_reported_at, completed_at
         FROM bookings WHERE id = $1 FOR UPDATE`,
      [bookingId],
    );
    const booking = result.rows[0];
    if (!booking) {
      throw new AppError(404, 'Agendamento não encontrado.');
    }
    if (booking.customer_id !== user.id) {
      throw new AppError(403, 'Você não tem permissão para confirmar este agendamento.');
    }
    const awaitingConfirmation =
      booking.status === 'completion_pending' ||
      (booking.status === 'confirmed' && booking.completion_reported_at !== null && booking.completed_at === null);
    if (!awaitingConfirmation) {
      throw new AppError(409, 'Não há uma conclusão aguardando sua confirmação.');
    }
    await tx.query(
      `UPDATE bookings
          SET status = 'completed',
              completion_reported_at = COALESCE(completion_reported_at, $2),
              completed_at = COALESCE(completed_at, $2),
              decided_at = $2
        WHERE id = $1`,
      [booking.id, now.toISOString()],
    );
    await createInAppNotification(tx, {
      recipientId: booking.professional_id,
      title: 'Atendimento concluído',
      message: 'O cliente confirmou a conclusão do atendimento.',
      href: '/painel',
    }, now);
    return { id: booking.id, status: 'completed' };
  });
}

export async function createBookingReview(
  db: DbClient,
  user: AuthenticatedUser,
  bookingId: string,
  input: { rating: number; text?: string },
  now: Date = new Date(),
): Promise<{ id: string; rating: number; text: string }> {
  if (user.role !== 'customer') {
    throw new AppError(403, 'Apenas clientes podem avaliar um atendimento.');
  }
  if (!UUID_PATTERN.test(bookingId)) {
    throw new AppError(404, 'Agendamento não encontrado.');
  }
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new AppError(400, 'A avaliação deve ser uma nota inteira de 1 a 5.');
  }
  const text = (input.text ?? '').trim();
  if (text.length > 1000) {
    throw new AppError(400, 'A avaliação pode ter até 1000 caracteres.');
  }

  const id = randomUUID();
  try {
    return await db.transaction(async (tx) => {
      const result = await tx.query<{
        id: string;
        customer_id: string;
        professional_id: string;
        status: string;
        completed_at: Date | string | null;
      }>(
        `SELECT id, customer_id, professional_id, status, completed_at
           FROM bookings WHERE id = $1 FOR UPDATE`,
        [bookingId],
      );
      const booking = result.rows[0];
      if (!booking) {
        throw new AppError(404, 'Agendamento não encontrado.');
      }
      if (booking.customer_id !== user.id) {
        throw new AppError(403, 'Você não tem permissão para avaliar este atendimento.');
      }
      const isCompleted =
        booking.status === 'completed' ||
        (booking.status === 'confirmed' && booking.completed_at !== null);
      if (!isCompleted) {
        throw new AppError(409, 'Você só pode avaliar um atendimento concluído.');
      }
      await tx.query(
        `INSERT INTO booking_reviews
           (id, booking_id, customer_id, professional_id, rating, text, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [id, booking.id, user.id, booking.professional_id, input.rating, text, now.toISOString()],
      );
      await tx.query(
        `UPDATE professional_profiles
            SET rating_average = ROUND(
                  ((COALESCE(rating_average, 0) * rating_count + $2) / (rating_count + 1))::numeric,
                  1
                ),
                rating_count = rating_count + 1
          WHERE user_id = $1`,
        [booking.professional_id, input.rating],
      );
      await createInAppNotification(tx, {
        recipientId: booking.professional_id,
        title: 'Nova avaliação recebida',
        message: 'Um cliente avaliou um atendimento concluído.',
        href: '/painel',
      }, now);
      return { id, rating: input.rating, text };
    });
  } catch (error) {
    if (isPgUniqueViolation(error)) {
      throw new AppError(409, 'Este atendimento já foi avaliado.');
    }
    throw error;
  }
}
