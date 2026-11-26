import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PATCH as notificationPatch } from '../../src/app/api/notifications/[id]/route';
import { GET as notificationsGet } from '../../src/app/api/notifications/route';
import { SESSION_COOKIE_NAME } from '../../src/server/auth/session';
import { createMemoryDb, setGlobalDbForTesting, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';
import { registerUser } from '../../src/server/services/authService';
import { createInAppNotification } from '../../src/server/services/notificationService';

describe('in-app notification API', () => {
  let db: DbClient;
  let userCookie: string;
  let otherUserCookie: string;
  let notificationId: string;

  beforeEach(async () => {
    db = await createMemoryDb();
    await applySchema(db);
    setGlobalDbForTesting(Promise.resolve(db));
    const user = await registerUser(db, {
      name: 'Ana',
      email: 'ana@test.com',
      password: 'password123',
      role: 'customer',
    });
    const otherUser = await registerUser(db, {
      name: 'Carla',
      email: 'carla@test.com',
      password: 'password123',
      role: 'professional',
      bio: 'Limpeza residencial detalhada.',
      serviceRegion: 'Pinheiros',
      phoneWhatsapp: '11999990101',
      categories: ['cleaning'],
    });
    userCookie = `${SESSION_COOKIE_NAME}=${user.sessionToken}`;
    otherUserCookie = `${SESSION_COOKIE_NAME}=${otherUser.sessionToken}`;
    notificationId = '00000000-0000-4000-8000-000000000250';
    await db.transaction((tx) =>
      createInAppNotification(tx, {
        recipientId: user.user.id,
        title: 'Novo pedido',
        message: 'Você recebeu uma atualização.',
        href: '/meus-pedidos',
      }),
    );
    const inserted = await db.query<{ id: string }>(
      `SELECT id FROM in_app_notifications WHERE recipient_id = $1`,
      [user.user.id],
    );
    notificationId = inserted.rows[0]!.id;
  });

  afterEach(async () => {
    setGlobalDbForTesting(undefined);
    await db.close();
  });

  it('lists only the recipient’s notifications and marks them read with ownership checks', async () => {
    const unauthenticated = await notificationsGet(new Request('http://localhost/api/notifications'));
    expect(unauthenticated.status).toBe(401);

    const ownList = await notificationsGet(
      new Request('http://localhost/api/notifications', { headers: { cookie: userCookie } }),
    );
    expect(await ownList.json()).toMatchObject({
      notifications: [{ id: notificationId, isRead: false, href: '/meus-pedidos' }],
    });

    const forbiddenUpdate = await notificationPatch(
      new Request(`http://localhost/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: { cookie: otherUserCookie },
      }),
      { params: Promise.resolve({ id: notificationId }) },
    );
    expect(forbiddenUpdate.status).toBe(404);

    const markedRead = await notificationPatch(
      new Request(`http://localhost/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: { cookie: userCookie },
      }),
      { params: Promise.resolve({ id: notificationId }) },
    );
    expect(markedRead.status).toBe(200);
    const updatedList = await notificationsGet(
      new Request('http://localhost/api/notifications', { headers: { cookie: userCookie } }),
    );
    expect(await updatedList.json()).toMatchObject({
      notifications: [{ id: notificationId, isRead: true }],
    });
  });

  it('rejects external notification destinations at the persistence boundary', async () => {
    const user = await registerUser(db, {
      name: 'Outro cliente',
      email: 'outro@test.com',
      password: 'password123',
      role: 'customer',
    });
    await expect(
      db.transaction((tx) =>
        createInAppNotification(tx, {
          recipientId: user.user.id,
          title: 'Não seguro',
          message: 'Destino externo.',
          href: 'https://example.com',
        }),
      ),
    ).rejects.toThrow(/internal application path/i);
  });
});
