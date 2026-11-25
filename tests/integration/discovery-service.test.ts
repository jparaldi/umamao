import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { DEMO_PROFESSIONALS, seedDemoData } from '../../src/server/db/seed';
import {
  getPublicProfessionalById,
  searchProfessionals,
} from '../../src/server/services/discoveryService';

describe('server/services/discoveryService', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('filters by category, location, availability, and rating without leaking private data', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const now = new Date('2026-11-25T15:00:00Z');
    await seedDemoData(db, now);

    const cleaningInPinheiros = await searchProfessionals(
      db,
      { category: 'cleaning', location: 'Pinheiros', availability: 'available' },
      now,
    );
    expect(cleaningInPinheiros).toHaveLength(1);
    expect(cleaningInPinheiros[0]?.name).toBe('Carla Nogueira');
    expect(cleaningInPinheiros[0]?.isDemo).toBe(true);
    expect(cleaningInPinheiros[0]?.availableSlotsCount).toBe(2);
    // Privacy: phone and email MUST NOT be present on public summary
    expect('phoneWhatsapp' in (cleaningInPinheiros[0] as object)).toBe(false);
    expect('email' in (cleaningInPinheiros[0] as object)).toBe(false);

    const highRated = await searchProfessionals(db, { minRating: '4.9' }, now);
    expect(highRated.every((p) => (p.ratingAverage ?? 0) >= 4.9)).toBe(true);

    const alphabetical = await searchProfessionals(db, { sort: 'name' }, now);
    expect(alphabetical.map((professional) => professional.name)).toEqual([
      'Carla Nogueira',
      'Diego Ferreira',
      'Fernanda Lima',
      'Juliana Costa',
      'Marcos Tavares',
      'Rafael Oliveira',
    ]);

    const byRating = await searchProfessionals(db, { sort: 'rating' }, now);
    expect(byRating.map((professional) => professional.name)).toEqual([
      'Carla Nogueira',
      'Fernanda Lima',
      'Rafael Oliveira',
      'Marcos Tavares',
      'Juliana Costa',
      'Diego Ferreira',
    ]);

    const detail = await getPublicProfessionalById(db, DEMO_PROFESSIONALS[0]!.id, now);
    expect(detail).not.toBeNull();
    expect(detail?.availableSlots.length).toBe(2);
    expect(detail?.portfolio).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Cozinha e sala organizadas',
          categoryId: 'cleaning',
        }),
      ]),
    );
    expect('phoneWhatsapp' in (detail as object)).toBe(false);
    expect('email' in (detail as object)).toBe(false);

    const reviewCustomerId = '00000000-0000-4000-8000-000000000202';
    const reviewSlotId = '00000000-0000-4000-8000-000000000203';
    const reviewBookingId = '00000000-0000-4000-8000-000000000204';
    await db.query(
      `INSERT INTO users (id, name, email, password_hash, role)
       VALUES ($1, 'Cliente reservado', 'review@test.com', 'hash', 'customer')`,
      [reviewCustomerId],
    );
    await db.query(
      `INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
       VALUES ($1, $2, '2026-11-24T12:00:00Z', '2026-11-24T14:00:00Z')`,
      [reviewSlotId, DEMO_PROFESSIONALS[0]!.id],
    );
    await db.query(
      `INSERT INTO bookings
         (id, customer_id, professional_id, availability_slot_id, category_id, status)
       VALUES ($1, $2, $3, $4, 'cleaning', 'completed')`,
      [reviewBookingId, reviewCustomerId, DEMO_PROFESSIONALS[0]!.id, reviewSlotId],
    );
    await db.query(
      `INSERT INTO booking_reviews (id, booking_id, customer_id, professional_id, rating, text)
       VALUES ('00000000-0000-4000-8000-000000000205', $1, $2, $3, 5, 'Atendimento cuidadoso.')`,
      [reviewBookingId, reviewCustomerId, DEMO_PROFESSIONALS[0]!.id],
    );
    const reviewedDetail = await getPublicProfessionalById(db, DEMO_PROFESSIONALS[0]!.id, now);
    expect(reviewedDetail?.reviews).toEqual([
      expect.objectContaining({ rating: 5, text: 'Atendimento cuidadoso.' }),
    ]);
    expect('customerEmail' in (reviewedDetail?.reviews[0] ?? {})).toBe(false);

    const realProfessionalId = '00000000-0000-4000-8000-000000000201';
    await db.query(
      `INSERT INTO users (id, name, email, password_hash, role)
       VALUES ($1, 'Profissional real', 'real@test.com', 'hash', 'professional')`,
      [realProfessionalId],
    );
    await db.query(
      `INSERT INTO professional_profiles (user_id, bio, service_region, phone_whatsapp, categories)
       VALUES ($1, 'Bio de teste', 'Centro, São Paulo', '5511999999999', $2)`,
      [realProfessionalId, ['cleaning']],
    );
    const realDetail = await getPublicProfessionalById(db, realProfessionalId, now);
    expect(realDetail?.portfolio).toEqual([]);

    expect(await getPublicProfessionalById(db, 'not-a-uuid', now)).toBeNull();
  });
});
