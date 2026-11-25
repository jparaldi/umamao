import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DELETE as favoriteDelete } from '../../src/app/api/favorites/[professionalId]/route';
import { GET as favoritesGet, POST as favoritesPost } from '../../src/app/api/favorites/route';
import { createMemoryDb, setGlobalDbForTesting, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';

function sessionCookie(token: string): string {
  return `umamao_session=${token}`;
}

describe('favorite HTTP routes (real PostgreSQL)', () => {
  let db: DbClient;

  beforeEach(async () => {
    db = await createMemoryDb();
    await applySchema(db);
    setGlobalDbForTesting(Promise.resolve(db));
  });

  afterEach(async () => {
    setGlobalDbForTesting(undefined);
    await db.close();
  });

  it('requires a customer session and scopes listing and deletion to the signed-in customer', async () => {
    const customer = await registerUser(db, {
      name: 'Cliente',
      email: 'cliente@test.com',
      password: 'password123',
      role: 'customer',
    });
    const otherCustomer = await registerUser(db, {
      name: 'Outro cliente',
      email: 'outro@test.com',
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

    const anonymousList = await favoritesGet(new Request('http://localhost/api/favorites'));
    expect(anonymousList.status).toBe(401);

    const professionalList = await favoritesGet(
      new Request('http://localhost/api/favorites', {
        headers: { cookie: sessionCookie(professional.sessionToken) },
      }),
    );
    expect(professionalList.status).toBe(403);

    const addResponse = await favoritesPost(
      new Request('http://localhost/api/favorites', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          cookie: sessionCookie(customer.sessionToken),
        },
        body: JSON.stringify({ professionalId: professional.user.id }),
      }),
    );
    expect(addResponse.status).toBe(201);

    const ownList = await favoritesGet(
      new Request('http://localhost/api/favorites', {
        headers: { cookie: sessionCookie(customer.sessionToken) },
      }),
    );
    expect(ownList.status).toBe(200);
    const ownJson = (await ownList.json()) as {
      favorites: Array<{ id: string; name: string; phoneWhatsapp?: string }>;
    };
    expect(ownJson.favorites).toHaveLength(1);
    expect(ownJson.favorites[0]).toMatchObject({
      id: professional.user.id,
      name: 'Profissional',
    });
    expect(ownJson.favorites[0]).not.toHaveProperty('phoneWhatsapp');

    const otherList = await favoritesGet(
      new Request('http://localhost/api/favorites', {
        headers: { cookie: sessionCookie(otherCustomer.sessionToken) },
      }),
    );
    expect((await otherList.json()).favorites).toEqual([]);

    const otherDelete = await favoriteDelete(
      new Request(`http://localhost/api/favorites/${professional.user.id}`, {
        method: 'DELETE',
        headers: { cookie: sessionCookie(otherCustomer.sessionToken) },
      }),
      { params: Promise.resolve({ professionalId: professional.user.id }) },
    );
    expect(otherDelete.status).toBe(200);

    const ownDelete = await favoriteDelete(
      new Request(`http://localhost/api/favorites/${professional.user.id}`, {
        method: 'DELETE',
        headers: { cookie: sessionCookie(customer.sessionToken) },
      }),
      { params: Promise.resolve({ professionalId: professional.user.id }) },
    );
    expect(ownDelete.status).toBe(200);

    const emptyAfterDelete = await favoritesGet(
      new Request('http://localhost/api/favorites', {
        headers: { cookie: sessionCookie(customer.sessionToken) },
      }),
    );
    expect((await emptyAfterDelete.json()).favorites).toEqual([]);
  });

  it('rejects invalid and nonexistent professional IDs', async () => {
    const customer = await registerUser(db, {
      name: 'Cliente',
      email: 'cliente@test.com',
      password: 'password123',
      role: 'customer',
    });
    const response = await favoritesPost(
      new Request('http://localhost/api/favorites', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          cookie: sessionCookie(customer.sessionToken),
        },
        body: JSON.stringify({ professionalId: 'invalid' }),
      }),
    );
    expect(response.status).toBe(400);

    const missingResponse = await favoritesPost(
      new Request('http://localhost/api/favorites', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          cookie: sessionCookie(customer.sessionToken),
        },
        body: JSON.stringify({ professionalId: '00000000-0000-4000-8000-000000000999' }),
      }),
    );
    expect(missingResponse.status).toBe(404);
  });
});
