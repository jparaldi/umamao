import type { AuthenticatedUser } from '../auth/session';
import type { DbClient } from '../db/client';
import { AppError } from './errors';
import type { PublicProfessionalSummary } from './discoveryService';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_FAVORITES = 50;

function assertCustomer(user: AuthenticatedUser): void {
  if (user.role !== 'customer') {
    throw new AppError(403, 'Apenas clientes podem salvar profissionais favoritos.');
  }
}

function validateProfessionalId(professionalId: string): void {
  if (!UUID_PATTERN.test(professionalId)) {
    throw new AppError(400, 'Identificador de profissional inválido.');
  }
}

export async function listFavoriteIds(
  db: DbClient,
  user: AuthenticatedUser,
): Promise<string[]> {
  assertCustomer(user);
  const result = await db.query<{ professional_id: string }>(
    `SELECT professional_id
       FROM favorite_professionals
      WHERE customer_id = $1
      ORDER BY created_at DESC, professional_id ASC
      LIMIT $2`,
    [user.id, MAX_FAVORITES],
  );
  return result.rows.map((row) => row.professional_id);
}

export async function listFavoriteProfessionals(
  db: DbClient,
  user: AuthenticatedUser,
): Promise<PublicProfessionalSummary[]> {
  assertCustomer(user);
  const result = await db.query<{
    id: string;
    name: string;
    bio: string;
    service_region: string;
    categories: string[];
    rating_average: string | number | null;
    rating_count: number;
    is_demo: boolean;
    available_slots_count: number;
    next_slot_starts_at: Date | string | null;
  }>(
    `SELECT
       u.id,
       u.name,
       p.bio,
       p.service_region,
       p.categories,
       p.rating_average,
       p.rating_count,
       p.is_demo,
       COALESCE(avail.available_slots_count, 0)::int AS available_slots_count,
       avail.next_slot_starts_at
     FROM favorite_professionals f
     JOIN professional_profiles p ON p.user_id = f.professional_id
     JOIN users u ON u.id = p.user_id
     LEFT JOIN LATERAL (
       SELECT COUNT(*)::int AS available_slots_count, MIN(s.starts_at) AS next_slot_starts_at
         FROM availability_slots s
        WHERE s.professional_id = p.user_id
          AND s.starts_at > NOW()
          AND NOT EXISTS (
            SELECT 1 FROM bookings b
             WHERE b.availability_slot_id = s.id
               AND b.status IN ('confirmed', 'completion_pending', 'completed')
          )
     ) avail ON TRUE
     WHERE f.customer_id = $1
     ORDER BY f.created_at DESC, f.professional_id ASC
     LIMIT $2`,
    [user.id, MAX_FAVORITES],
  );

  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    bio: row.bio,
    serviceRegion: row.service_region,
    categories: row.categories,
    ratingAverage: row.rating_average === null ? null : Number(row.rating_average),
    ratingCount: Number(row.rating_count),
    availableSlotsCount: Number(row.available_slots_count),
    nextSlotStartsAt: row.next_slot_starts_at
      ? new Date(row.next_slot_starts_at).toISOString()
      : null,
    isDemo: Boolean(row.is_demo),
  }));
}

export async function addFavorite(
  db: DbClient,
  user: AuthenticatedUser,
  professionalId: string,
): Promise<void> {
  assertCustomer(user);
  validateProfessionalId(professionalId);

  await db.transaction(async (tx) => {
    const professional = await tx.query<{ user_id: string }>(
      `SELECT user_id FROM professional_profiles WHERE user_id = $1`,
      [professionalId],
    );
    if (professional.rows.length === 0) {
      throw new AppError(404, 'Profissional não encontrado.');
    }

    await tx.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [user.id]);
    const alreadyFavorite = await tx.query<{ professional_id: string }>(
      `SELECT professional_id
         FROM favorite_professionals
        WHERE customer_id = $1 AND professional_id = $2`,
      [user.id, professionalId],
    );
    if (alreadyFavorite.rows.length === 0) {
      const count = await tx.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM favorite_professionals WHERE customer_id = $1`,
        [user.id],
      );
      if (Number(count.rows[0]?.count ?? '0') >= MAX_FAVORITES) {
        throw new AppError(409, `Você pode salvar até ${MAX_FAVORITES} profissionais.`);
      }
    }

    await tx.query(
      `INSERT INTO favorite_professionals (customer_id, professional_id)
       VALUES ($1, $2)
       ON CONFLICT (customer_id, professional_id) DO NOTHING`,
      [user.id, professionalId],
    );
  });
}

export async function removeFavorite(
  db: DbClient,
  user: AuthenticatedUser,
  professionalId: string,
): Promise<void> {
  assertCustomer(user);
  validateProfessionalId(professionalId);
  await db.query(
    `DELETE FROM favorite_professionals WHERE customer_id = $1 AND professional_id = $2`,
    [user.id, professionalId],
  );
}
