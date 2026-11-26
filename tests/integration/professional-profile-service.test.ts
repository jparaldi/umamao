import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import {
  getMyProfessionalProfile,
  updateProfessionalProfile,
} from '../../src/server/services/professionalProfileService';

describe('server/services/professionalProfileService', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('updates and returns private fields only for the owning professional', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const professional = await registerUser(db, {
      name: 'Carla',
      email: 'carla@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Limpeza residencial detalhada.',
      serviceRegion: 'Pinheiros',
      phoneWhatsapp: '11999990101',
      categories: ['cleaning'],
    });
    const customer = await registerUser(db, {
      name: 'Cliente',
      email: 'cliente@test.com',
      password: 'password123',
      role: 'customer',
    });

    await expect(getMyProfessionalProfile(db, customer.user)).rejects.toMatchObject({ status: 403 });
    await expect(
      updateProfessionalProfile(db, customer.user, {
        name: 'Tentativa',
        bio: 'Uma descrição válida para perfil.',
        serviceRegion: 'Centro',
        phoneWhatsapp: '11999990000',
        categories: ['cleaning'],
      }),
    ).rejects.toMatchObject({ status: 403 });

    const updated = await updateProfessionalProfile(db, professional.user, {
      name: 'Carla Nogueira',
      bio: 'Limpeza detalhada, organização de ambientes e pós-obra leve.',
      serviceRegion: 'Pinheiros, São Paulo',
      phoneWhatsapp: '(11) 98888-0101',
      categories: ['cleaning', 'repairs'],
    });
    expect(updated).toEqual({
      name: 'Carla Nogueira',
      email: 'carla@test.com',
      bio: 'Limpeza detalhada, organização de ambientes e pós-obra leve.',
      serviceRegion: 'Pinheiros, São Paulo',
      phoneWhatsapp: '5511988880101',
      categories: ['cleaning', 'repairs'],
    });
    expect(await getMyProfessionalProfile(db, professional.user)).toEqual(updated);
    expect(await db.query(`SELECT phone_whatsapp FROM professional_profiles`)).toMatchObject({
      rows: [{ phone_whatsapp: '5511988880101' }],
    });
  });

  it('rejects invalid profile data without changing stored values', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const professional = await registerUser(db, {
      name: 'Carla',
      email: 'carla@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Limpeza residencial detalhada.',
      serviceRegion: 'Pinheiros',
      phoneWhatsapp: '11999990101',
      categories: ['cleaning'],
    });

    await expect(
      updateProfessionalProfile(db, professional.user, {
        name: 'C',
        bio: 'curta',
        serviceRegion: 'x',
        phoneWhatsapp: 'nope',
        categories: [],
      }),
    ).rejects.toMatchObject({ status: 400 });
    expect((await getMyProfessionalProfile(db, professional.user)).name).toBe('Carla');
  });
});
