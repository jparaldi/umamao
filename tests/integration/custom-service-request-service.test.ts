import { afterEach, describe, expect, it } from 'vitest';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import {
  createCustomServiceRequest,
  decideCustomServiceRequest,
  listMyCustomServiceRequests,
} from '../../src/server/services/customServiceRequestService';
import { listMyNotifications } from '../../src/server/services/notificationService';

describe('server/services/customServiceRequestService', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('creates directed requests and restricts decisions and lists by role and ownership', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const customer = await registerUser(db, {
      name: 'Cliente',
      email: 'cliente@test.com',
      password: 'password123',
      role: 'customer',
    });
    const otherCustomer = await registerUser(db, {
      name: 'Outra cliente',
      email: 'outra@test.com',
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

    await expect(
      createCustomServiceRequest(db, professional.user, professional.user.id, {
        title: 'Instalação de ventilador',
        details: 'Preciso instalar dois ventiladores de teto.',
      }),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      createCustomServiceRequest(db, customer.user, customer.user.id, {
        title: 'Instalação de ventilador',
        details: 'Preciso instalar dois ventiladores de teto.',
      }),
    ).rejects.toMatchObject({ status: 404 });

    const request = await createCustomServiceRequest(
      db,
      customer.user,
      professional.user.id,
      {
        title: 'Instalação de ventilador',
        details: 'Preciso instalar dois ventiladores de teto.',
      },
    );
    expect(request.status).toBe('pending');
    expect(await listMyNotifications(db, professional.user)).toMatchObject([
      { title: 'Novo pedido personalizado', href: '/painel', isRead: false },
    ]);
    await expect(
      decideCustomServiceRequest(db, otherProfessional.user, request.id, 'accept'),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      listMyCustomServiceRequests(db, otherCustomer.user),
    ).resolves.toEqual([]);

    expect(await listMyCustomServiceRequests(db, professional.user)).toMatchObject([
      { id: request.id, participantName: 'Cliente', participantRole: 'customer', status: 'pending' },
    ]);
    expect(await listMyCustomServiceRequests(db, customer.user)).toMatchObject([
      { id: request.id, participantName: 'Carla', participantRole: 'professional', status: 'pending' },
    ]);
    await expect(
      decideCustomServiceRequest(db, professional.user, request.id, 'accept'),
    ).resolves.toMatchObject({ status: 'accepted' });
    expect(await listMyNotifications(db, customer.user)).toMatchObject([
      { title: 'Resposta ao pedido personalizado', href: '/meus-pedidos', isRead: false },
    ]);
    await expect(
      decideCustomServiceRequest(db, professional.user, request.id, 'refuse'),
    ).rejects.toMatchObject({ status: 409 });
    expect(await listMyCustomServiceRequests(db, customer.user)).toMatchObject([
      { status: 'accepted' },
    ]);
  });
});
