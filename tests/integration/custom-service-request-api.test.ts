import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { POST as customDecisionPost } from '../../src/app/api/custom-requests/[id]/decision/route';
import { GET as customRequestsGet, POST as customRequestsPost } from '../../src/app/api/custom-requests/route';
import { SESSION_COOKIE_NAME } from '../../src/server/auth/session';
import { createMemoryDb, setGlobalDbForTesting, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';

describe('custom service request HTTP API', () => {
  let db: DbClient;
  let customerCookie: string;
  let professionalCookie: string;
  let otherProfessionalCookie: string;
  let professionalId: string;

  beforeEach(async () => {
    db = await createMemoryDb();
    await applySchema(db);
    setGlobalDbForTesting(Promise.resolve(db));
    const customer = await registerUser(db, {
      name: 'Ana',
      email: 'ana@test.com',
      password: 'password123',
      role: 'customer',
    });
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
    const otherProfessional = await registerUser(db, {
      name: 'Rafael',
      email: 'rafael@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Serviços elétricos residenciais.',
      serviceRegion: 'Moema',
      phoneWhatsapp: '11999990102',
      categories: ['electrical'],
    });
    customerCookie = `${SESSION_COOKIE_NAME}=${customer.sessionToken}`;
    professionalCookie = `${SESSION_COOKIE_NAME}=${professional.sessionToken}`;
    otherProfessionalCookie = `${SESSION_COOKIE_NAME}=${otherProfessional.sessionToken}`;
    professionalId = professional.user.id;
  });

  afterEach(async () => {
    setGlobalDbForTesting(undefined);
    await db.close();
  });

  it('requires authentication, customer role, and professional ownership', async () => {
    const unauthorized = await customRequestsGet(new Request('http://localhost/api/custom-requests'));
    expect(unauthorized.status).toBe(401);

    const body = JSON.stringify({
      professionalId,
      title: 'Instalação de ventilador',
      details: 'Preciso instalar dois ventiladores de teto.',
    });
    const forbiddenCreate = await customRequestsPost(
      new Request('http://localhost/api/custom-requests', {
        method: 'POST',
        headers: { cookie: professionalCookie, 'content-type': 'application/json' },
        body,
      }),
    );
    expect(forbiddenCreate.status).toBe(403);

    const created = await customRequestsPost(
      new Request('http://localhost/api/custom-requests', {
        method: 'POST',
        headers: { cookie: customerCookie, 'content-type': 'application/json' },
        body,
      }),
    );
    expect(created.status).toBe(201);
    const { request } = (await created.json()) as { request: { id: string } };

    const forbiddenDecision = await customDecisionPost(
      new Request(`http://localhost/api/custom-requests/${request.id}/decision`, {
        method: 'POST',
        headers: { cookie: otherProfessionalCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ decision: 'accept' }),
      }),
      { params: Promise.resolve({ id: request.id }) },
    );
    expect(forbiddenDecision.status).toBe(403);

    const accepted = await customDecisionPost(
      new Request(`http://localhost/api/custom-requests/${request.id}/decision`, {
        method: 'POST',
        headers: { cookie: professionalCookie, 'content-type': 'application/json' },
        body: JSON.stringify({ decision: 'accept' }),
      }),
      { params: Promise.resolve({ id: request.id }) },
    );
    expect(accepted.status).toBe(200);
    const customerList = await customRequestsGet(
      new Request('http://localhost/api/custom-requests', { headers: { cookie: customerCookie } }),
    );
    expect(await customerList.json()).toMatchObject({
      requests: [{ id: request.id, status: 'accepted' }],
    });
  });
});
