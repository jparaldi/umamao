import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import {
  addFavorite,
  listFavoriteIds,
  listFavoriteProfessionals,
  removeFavorite,
} from '../../src/server/services/favoritesService';

describe('server/services/favoritesService', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('keeps favorites private to each customer and makes save/remove idempotent', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const customerA = await registerUser(db, {
      name: 'Cliente A',
      email: 'cliente-a@test.com',
      password: 'password123',
      role: 'customer',
    });
    const customerB = await registerUser(db, {
      name: 'Cliente B',
      email: 'cliente-b@test.com',
      password: 'password123',
      role: 'customer',
    });
    const professional = await registerUser(db, {
      name: 'Profissional',
      email: 'pro@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Serviços elétricos residenciais.',
      serviceRegion: 'Centro, São Paulo',
      phoneWhatsapp: '11999991111',
      categories: ['electrical'],
    });

    await addFavorite(db, customerA.user, professional.user.id);
    await addFavorite(db, customerA.user, professional.user.id);

    expect(await listFavoriteIds(db, customerA.user)).toEqual([professional.user.id]);
    expect(await listFavoriteIds(db, customerB.user)).toEqual([]);
    expect(await listFavoriteProfessionals(db, customerA.user)).toEqual([
      expect.objectContaining({
        id: professional.user.id,
        name: 'Profissional',
        serviceRegion: 'Centro, São Paulo',
      }),
    ]);

    await removeFavorite(db, customerB.user, professional.user.id);
    expect(await listFavoriteIds(db, customerA.user)).toEqual([professional.user.id]);
    await removeFavorite(db, customerA.user, professional.user.id);
    await removeFavorite(db, customerA.user, professional.user.id);
    expect(await listFavoriteIds(db, customerA.user)).toEqual([]);
  });

  it('rejects professionals and unknown profile IDs', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const customer = await registerUser(db, {
      name: 'Cliente',
      email: 'cliente@test.com',
      password: 'password123',
      role: 'customer',
    });
    const professional = await registerUser(db, {
      name: 'Profissional',
      email: 'pro@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Serviços elétricos residenciais.',
      serviceRegion: 'Centro, São Paulo',
      phoneWhatsapp: '11999991111',
      categories: ['electrical'],
    });

    await expect(addFavorite(db, professional.user, customer.user.id)).rejects.toMatchObject({
      status: 403,
    });
    await expect(addFavorite(db, customer.user, '00000000-0000-4000-8000-000000000999')).rejects
      .toMatchObject({ status: 404 });
    await expect(addFavorite(db, customer.user, 'invalid')).rejects.toMatchObject({ status: 400 });
  });
});
