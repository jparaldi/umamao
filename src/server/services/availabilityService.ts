import { randomUUID } from 'node:crypto';
import { validateSlotWindow } from '../../domain/booking';
import type { AuthenticatedUser } from '../auth/session';
import type { DbClient } from '../db/client';
import { AppError } from './errors';

export interface ProfessionalSlotItem {
  id: string;
  startsAt: string;
  endsAt: string;
  hasConfirmedBooking: boolean;
  pendingRequestsCount: number;
}

function assertProfessional(user: AuthenticatedUser): void {
  if (user.role !== 'professional') {
    throw new AppError(403, 'Apenas profissionais podem gerenciar horários de disponibilidade.');
  }
}

export async function listMyAvailability(
  db: DbClient,
  user: AuthenticatedUser,
): Promise<ProfessionalSlotItem[]> {
  assertProfessional(user);

  const result = await db.query<{
    id: string;
    starts_at: Date | string;
    ends_at: Date | string;
    has_confirmed: boolean;
    pending_count: number;
  }>(
    `SELECT
       s.id,
       s.starts_at,
       s.ends_at,
       EXISTS(
         SELECT 1 FROM bookings b
          WHERE b.availability_slot_id = s.id
            AND b.status IN ('confirmed', 'completion_pending', 'completed')
       ) AS has_confirmed,
       (
         SELECT COUNT(*)::int FROM bookings b WHERE b.availability_slot_id = s.id AND b.status = 'pending'
       ) AS pending_count
     FROM availability_slots s
     WHERE s.professional_id = $1
     ORDER BY s.starts_at ASC
     LIMIT 50`,
    [user.id],
  );

  return result.rows.map((row) => ({
    id: row.id,
    startsAt: new Date(row.starts_at).toISOString(),
    endsAt: new Date(row.ends_at).toISOString(),
    hasConfirmedBooking: Boolean(row.has_confirmed),
    pendingRequestsCount: Number(row.pending_count),
  }));
}

export async function addAvailabilitySlot(
  db: DbClient,
  user: AuthenticatedUser,
  input: { startsAt: string; endsAt: string },
  now: Date = new Date(),
): Promise<ProfessionalSlotItem> {
  assertProfessional(user);

  const validated = validateSlotWindow(input.startsAt, input.endsAt, now);
  if (!validated.ok) {
    throw new AppError(400, validated.error);
  }

  const slotId = randomUUID();
  await db.transaction(async (tx) => {
    const overlap = await tx.query<{ id: string }>(
      `SELECT id FROM availability_slots
        WHERE professional_id = $1
          AND starts_at < $3
          AND ends_at > $2
        LIMIT 1`,
      [user.id, validated.startsAt.toISOString(), validated.endsAt.toISOString()],
    );
    if (overlap.rows.length > 0) {
      throw new AppError(409, 'Este horário se sobrepõe a outro horário já publicado.');
    }

    await tx.query(
      `INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
       VALUES ($1, $2, $3, $4)`,
      [slotId, user.id, validated.startsAt.toISOString(), validated.endsAt.toISOString()],
    );
  });

  return {
    id: slotId,
    startsAt: validated.startsAt.toISOString(),
    endsAt: validated.endsAt.toISOString(),
    hasConfirmedBooking: false,
    pendingRequestsCount: 0,
  };
}

export async function deleteAvailabilitySlot(
  db: DbClient,
  user: AuthenticatedUser,
  slotId: string,
): Promise<void> {
  assertProfessional(user);

  await db.transaction(async (tx) => {
    const slotRes = await tx.query<{ id: string }>(
      `SELECT id FROM availability_slots WHERE id = $1 AND professional_id = $2`,
      [slotId, user.id],
    );
    if (slotRes.rows.length === 0) {
      throw new AppError(404, 'Horário não encontrado.');
    }

    const bookingsRes = await tx.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM bookings WHERE availability_slot_id = $1`,
      [slotId],
    );
    if (Number(bookingsRes.rows[0]?.count ?? '0') > 0) {
      throw new AppError(
        409,
        'Não é possível remover um horário que já possui solicitações vinculadas.',
      );
    }

    await tx.query(`DELETE FROM availability_slots WHERE id = $1 AND professional_id = $2`, [
      slotId,
      user.id,
    ]);
  });
}
