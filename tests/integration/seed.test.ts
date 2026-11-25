import { afterEach, describe, expect, it } from 'vitest';
import { INITIAL_CATEGORIES } from '../../src/domain/categories';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { DEMO_PROFESSIONALS, seedDemoData } from '../../src/server/db/seed';

describe('server/db/seed', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('seeds labeled demo professionals covering all 7 initial categories idempotently', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const now = new Date('2026-11-25T15:00:00Z');
    await seedDemoData(db, now);
    await seedDemoData(db, now);

    const pros = await db.query<{
      categories: string[];
      is_demo: boolean;
      rating_average: string | null;
    }>(`SELECT categories, is_demo, rating_average FROM professional_profiles`);

    expect(pros.rows.length).toBe(DEMO_PROFESSIONALS.length);
    expect(pros.rows.every((row) => row.is_demo === true)).toBe(true);
    expect(pros.rows.some((row) => row.rating_average === null)).toBe(true);

    const covered = new Set(pros.rows.flatMap((row) => row.categories));
    for (const category of INITIAL_CATEGORIES) {
      expect(covered.has(category.id)).toBe(true);
    }

    const slots = await db.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM availability_slots`);
    expect(Number(slots.rows[0]?.count)).toBeGreaterThanOrEqual(6);
  });
});
