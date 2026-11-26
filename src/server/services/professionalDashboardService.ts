import type { AuthenticatedUser } from '../auth/session';
import type { DbClient, QueryResultRow } from '../db/client';
import { AppError } from './errors';

export interface ProfessionalDashboardSummary extends QueryResultRow {
  availableSlots: number;
  pendingRequests: number;
  confirmedBookings: number;
}

export async function getProfessionalDashboardSummary(
  db: DbClient,
  user: AuthenticatedUser,
  now: Date = new Date(),
): Promise<ProfessionalDashboardSummary> {
  if (user.role !== 'professional') {
    throw new AppError(403, 'Apenas profissionais podem acessar o resumo da agenda.');
  }

  const result = await db.query<ProfessionalDashboardSummary>(
    `SELECT
       (
         SELECT COUNT(*)::int
           FROM availability_slots s
          WHERE s.professional_id = $1
            AND s.starts_at > $2
            AND NOT EXISTS (
              SELECT 1 FROM bookings b
               WHERE b.availability_slot_id = s.id
                 AND b.status IN ('confirmed', 'completion_pending', 'completed')
            )
       ) AS "availableSlots",
       (
         SELECT COUNT(*)::int
           FROM bookings b
           JOIN availability_slots s ON s.id = b.availability_slot_id
          WHERE b.professional_id = $1
            AND b.status = 'pending'
            AND b.created_at >= $2::timestamptz - INTERVAL '48 hours'
            AND s.starts_at > $2
       ) AS "pendingRequests",
       (
         SELECT COUNT(*)::int
           FROM bookings b
           JOIN availability_slots s ON s.id = b.availability_slot_id
          WHERE b.professional_id = $1
            AND b.status IN ('confirmed', 'completion_pending')
            AND b.completed_at IS NULL
            AND s.starts_at > $2
       ) AS "confirmedBookings"`,
    [user.id, now.toISOString()],
  );
  const row = result.rows[0];
  if (!row) {
    throw new Error('Não foi possível calcular o resumo da agenda profissional.');
  }
  return {
    availableSlots: Number(row.availableSlots),
    pendingRequests: Number(row.pendingRequests),
    confirmedBookings: Number(row.confirmedBookings),
  };
}
