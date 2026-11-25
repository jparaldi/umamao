import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { loginUser, registerUser } from '../../src/server/services/authService';
import { AppError } from '../../src/server/services/errors';

describe('server/services/authService', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('registers customer and professional, blocks duplicate email, and authenticates', async () => {
    db = await createMemoryDb();
    await applySchema(db);

    const customer = await registerUser(db, {
      name: 'Joana Ribeiro',
      email: 'joana@example.com',
      password: 'password123',
      role: 'customer',
    });
    expect(customer.user.role).toBe('customer');
    expect(customer.sessionToken.length).toBeGreaterThan(20);

    await expect(
      registerUser(db, {
        name: 'Outra Joana',
        email: 'JOANA@example.com',
        password: 'password123',
        role: 'customer',
      }),
    ).rejects.toMatchObject({ status: 409 });

    const pro = await registerUser(db, {
      name: 'Pedro Alves',
      email: 'pedro@example.com',
      password: 'password123',
      role: 'professional',
      bio: 'Serviços elétricos residenciais completos.',
      serviceRegion: 'Pinheiros, SP',
      phoneWhatsapp: '11988887777',
      categories: ['electrical'],
    });
    expect(pro.user.role).toBe('professional');

    const loggedIn = await loginUser(db, {
      email: 'pedro@example.com',
      password: 'password123',
    });
    expect(loggedIn.user.id).toBe(pro.user.id);

    await expect(
      loginUser(db, { email: 'pedro@example.com', password: 'wrongpassword' }),
    ).rejects.toBeInstanceOf(AppError);
    await expect(
      loginUser(db, { email: 'nobody@example.com', password: 'password123' }),
    ).rejects.toMatchObject({ status: 401, message: 'E-mail ou senha inválidos.' });
  });
});
