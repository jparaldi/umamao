import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { createMemoryDb } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { listCustomerBookings, listProfessionalBookings } from '../../src/server/services/bookingService';
import { registerUser } from '../../src/server/services/authService';

it('pages each owner’s requests deterministically and retains the default API limit', async () => {
  const db = await createMemoryDb();
  try {
    await applySchema(db);
    const { user: customer } = await registerUser(db, {
      name: 'Cliente Teste', email: 'customer@example.test', password: 'longpassword', role: 'customer',
    });
    const { user: otherCustomer } = await registerUser(db, {
      name: 'Outro Cliente', email: 'other@example.test', password: 'longpassword', role: 'customer',
    });
    async function registerProfessional(email: string) {
      return (await registerUser(db, {
        name: 'Profissional Teste', email, password: 'longpassword', role: 'professional',
        phoneWhatsapp: '11999990000', serviceRegion: 'São Paulo', bio: 'Experiência em limpeza residencial.',
        categories: ['cleaning'],
      })).user;
    }
    const professional = await registerProfessional('pro@example.test');
    const otherProfessional = await registerProfessional('another@example.test');
    async function seedRequests(customerId: string, professionalId: string, count: number) {
      const slot = randomUUID();
      await db.query(`
        INSERT INTO availability_slots (id, professional_id, starts_at, ends_at)
        VALUES ($1, $2, '2030-01-01T10:00Z', '2030-01-01T11:00Z')
      `, [slot, professionalId]);
      const ids = Array.from({ length: count }, () => randomUUID()).sort().reverse();
      await db.query(`
        INSERT INTO bookings (id, customer_id, professional_id, availability_slot_id, category_id, status, created_at)
        SELECT id, $2, $3, $4, 'cleaning', 'pending', '2026-01-01T10:00Z'
        FROM unnest($1::uuid[]) AS id
      `, [ids, customerId, professionalId, slot]);
      return ids;
    }
    const ids = await seedRequests(customer.id, professional.id, 52);
    await seedRequests(otherCustomer.id, otherProfessional.id, 52);
    const now = new Date('2026-01-01T11:00Z');
    for (const list of [
      (page?: number) => listCustomerBookings(db, customer, now, page),
      (page?: number) => listProfessionalBookings(db, professional, now, page),
    ]) {
      expect((await list()).map((item) => item.id)).toEqual(ids.slice(0, 50));
      expect((await list(1)).map((item) => item.id)).toEqual(ids.slice(0, 51));
      expect((await list(2)).map((item) => item.id)).toEqual(ids.slice(50));
      expect(await list(3)).toEqual([]);
    }
  } finally {
    await db.close();
  }
});
