import { parseDiscoveryQuery } from '../../domain/discovery';
import { getDemoPortfolio, type DemoPortfolioWork } from '../../domain/demo-portfolio';
import type { DbClient } from '../db/client';
import { AppError } from './errors';

export interface PublicSlot {
  id: string;
  startsAt: string;
  endsAt: string;
}

export interface PublicProfessionalReview {
  rating: number;
  text: string;
  createdAt: string;
}

export interface PublicProfessionalSummary {
  id: string;
  name: string;
  bio: string;
  serviceRegion: string;
  categories: string[];
  ratingAverage: number | null;
  ratingCount: number;
  availableSlotsCount: number;
  nextSlotStartsAt: string | null;
  isDemo: boolean;
}

export interface PublicProfessionalDetail extends PublicProfessionalSummary {
  availableSlots: PublicSlot[];
  portfolio: readonly DemoPortfolioWork[];
  reviews: PublicProfessionalReview[];
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function searchProfessionals(
  db: DbClient,
  rawQuery: Record<string, string | undefined>,
  now: Date = new Date(),
): Promise<PublicProfessionalSummary[]> {
  const parsed = parseDiscoveryQuery(rawQuery);
  if (!parsed.ok) {
    throw new AppError(400, parsed.error);
  }
  const filters = parsed.value;
  const params: unknown[] = [now.toISOString()];
  const conditions: string[] = [];

  if (filters.categoryId) {
    params.push(filters.categoryId);
    conditions.push(`$${params.length} = ANY(p.categories)`);
  }

  if (filters.location) {
    params.push(`%${filters.location}%`);
    conditions.push(`p.service_region ILIKE $${params.length}`);
  }

  if (filters.minRating !== undefined) {
    params.push(filters.minRating);
    conditions.push(`p.rating_average IS NOT NULL AND p.rating_average >= $${params.length}`);
  }

  if (filters.onlyAvailable) {
    conditions.push(`COALESCE(avail.available_slots_count, 0) > 0`);
  }

  params.push(filters.limit);
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy =
    filters.sort === 'name'
      ? 'u.name ASC'
      : filters.sort === 'rating'
        ? 'p.rating_average DESC NULLS LAST, u.name ASC'
        : `(COALESCE(avail.available_slots_count, 0) > 0) DESC,
           p.rating_average DESC NULLS LAST,
           u.name ASC`;

  const sql = `
    SELECT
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
    FROM professional_profiles p
    JOIN users u ON u.id = p.user_id
    LEFT JOIN LATERAL (
      SELECT
        COUNT(*)::int AS available_slots_count,
        MIN(s.starts_at) AS next_slot_starts_at
      FROM availability_slots s
      WHERE s.professional_id = p.user_id
        AND s.starts_at > $1
        AND NOT EXISTS (
          SELECT 1 FROM bookings b
          WHERE b.availability_slot_id = s.id
            AND b.status IN ('confirmed', 'completion_pending', 'completed')
        )
    ) avail ON TRUE
    ${whereClause}
    ORDER BY ${orderBy}
    LIMIT $${params.length}
  `;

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
  }>(sql, params);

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

export async function getPublicProfessionalById(
  db: DbClient,
  professionalId: string,
  now: Date = new Date(),
): Promise<PublicProfessionalDetail | null> {
  if (!UUID_PATTERN.test(professionalId)) {
    return null;
  }

  const profResult = await db.query<{
    id: string;
    name: string;
    bio: string;
    service_region: string;
    categories: string[];
    rating_average: string | number | null;
    rating_count: number;
    is_demo: boolean;
  }>(
    `SELECT u.id, u.name, p.bio, p.service_region, p.categories, p.rating_average, p.rating_count, p.is_demo
       FROM professional_profiles p
       JOIN users u ON u.id = p.user_id
      WHERE p.user_id = $1`,
    [professionalId],
  );

  const row = profResult.rows[0];
  if (!row) {
    return null;
  }

  const slotsResult = await db.query<{ id: string; starts_at: Date | string; ends_at: Date | string }>(
    `SELECT s.id, s.starts_at, s.ends_at
       FROM availability_slots s
      WHERE s.professional_id = $1
        AND s.starts_at > $2
        AND NOT EXISTS (
          SELECT 1 FROM bookings b
          WHERE b.availability_slot_id = s.id
            AND b.status IN ('confirmed', 'completion_pending', 'completed')
        )
      ORDER BY s.starts_at ASC
      LIMIT 50`,
    [professionalId, now.toISOString()],
  );

  const availableSlots: PublicSlot[] = slotsResult.rows.map((slot) => ({
    id: slot.id,
    startsAt: new Date(slot.starts_at).toISOString(),
    endsAt: new Date(slot.ends_at).toISOString(),
  }));
  const reviewsResult = await db.query<{
    rating: number;
    text: string;
    created_at: Date | string;
  }>(
    `SELECT rating, text, created_at
       FROM booking_reviews
      WHERE professional_id = $1
      ORDER BY created_at DESC
      LIMIT 20`,
    [professionalId],
  );

  return {
    id: row.id,
    name: row.name,
    bio: row.bio,
    serviceRegion: row.service_region,
    categories: row.categories,
    ratingAverage: row.rating_average === null ? null : Number(row.rating_average),
    ratingCount: Number(row.rating_count),
    availableSlotsCount: availableSlots.length,
    nextSlotStartsAt: availableSlots[0]?.startsAt ?? null,
    isDemo: Boolean(row.is_demo),
    availableSlots,
    portfolio: getDemoPortfolio(row.id, Boolean(row.is_demo)),
    reviews: reviewsResult.rows.map((review) => ({
      rating: Number(review.rating),
      text: review.text,
      createdAt: new Date(review.created_at).toISOString(),
    })),
  };
}
