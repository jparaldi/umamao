import { randomUUID } from 'node:crypto';
import { rm } from 'node:fs/promises';
import type { FullConfig } from '@playwright/test';
import { createFileOrRemoteDb } from '../../../src/server/db/client';
import { applySchema } from '../../../src/server/db/schema';
import { registerUser } from '../../../src/server/services/authService';

export const closeoutCustomer = 'booking-closeout-customer@example.test';
export const closeoutProfessional = 'booking-closeout-professional@example.test';
export const closeoutPassword = 'test-booking-closeout';

export default async function seedCloseout(config: FullConfig) {
  const dataPath: string = config.metadata.bookingDatabaseDirectory;
  const originalDatabase = process.env.DATABASE_URL;
  const originalDataPath = process.env.UMAMAO_PG_DIR;
  process.env.UMAMAO_PG_DIR = dataPath;
  delete process.env.DATABASE_URL;
  const db = await createFileOrRemoteDb();
  try {
    await applySchema(db);
    const { user: customer } = await registerUser(db, {
      name: 'Cliente do teste', email: closeoutCustomer, password: closeoutPassword, role: 'customer',
    });
    const { user: professional } = await registerUser(db, {
      name: 'Profissional do teste',
      email: closeoutProfessional,
      password: closeoutPassword,
      role: 'professional',
      phoneWhatsapp: '11987654321',
      serviceRegion: 'São Paulo',
      categories: ['cleaning'],
      bio: 'Serviços de limpeza residencial.',
    });
    const slot = randomUUID();
    await db.query(`
      INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
      VALUES ($1, $2, '2020-01-01T10:00:00Z', '2020-01-01T11:00:00Z')
    `, [slot, professional.id]);
    await db.query(`
      INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status, decided_at, created_at)
      VALUES ($1, $2, $3, $4, 'cleaning', 'confirmed', '2020-01-01T09:00:00Z', '2020-01-01T08:00:00Z')
    `, [randomUUID(), customer.id, professional.id, slot]);
    const recentIds = Array.from({ length: 50 }, () => randomUUID());
    await db.query(`
      INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status)
      SELECT id, $2, $3, $4, 'cleaning', 'refused' FROM unnest($1::uuid[]) AS id
    `, [recentIds, customer.id, professional.id, slot]);
  } finally {
    await db.close();
    if (originalDatabase === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = originalDatabase;
    if (originalDataPath === undefined) delete process.env.UMAMAO_PG_DIR;
    else process.env.UMAMAO_PG_DIR = originalDataPath;
  }
  return () => rm(dataPath, { recursive: true, force: true });
}
