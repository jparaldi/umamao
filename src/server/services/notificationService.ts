import { randomUUID } from 'node:crypto';
import type { AuthenticatedUser } from '../auth/session';
import type { DbClient, DbQueryRunner, QueryResultRow } from '../db/client';
import { AppError } from './errors';

export interface InAppNotification extends QueryResultRow {
  id: string;
  title: string;
  message: string;
  href: string;
  isRead: boolean;
  createdAt: string;
}

export async function createInAppNotification(
  runner: DbQueryRunner,
  input: { recipientId: string; title: string; message: string; href: string },
  now: Date = new Date(),
): Promise<void> {
  if (!input.href.startsWith('/') || input.href.startsWith('//')) {
    throw new Error('Notification href must be an internal application path.');
  }
  await runner.query(
    `INSERT INTO in_app_notifications
       (id, recipient_id, title, message, href, created_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      randomUUID(),
      input.recipientId,
      input.title,
      input.message,
      input.href,
      now.toISOString(),
    ],
  );
}

export async function listMyNotifications(
  db: DbClient,
  user: AuthenticatedUser,
): Promise<InAppNotification[]> {
  const result = await db.query<{
    id: string;
    title: string;
    message: string;
    href: string;
    is_read: boolean;
    created_at: Date | string;
  }>(
    `SELECT id, title, message, href, is_read, created_at
       FROM in_app_notifications
      WHERE recipient_id = $1
      ORDER BY created_at DESC
      LIMIT 50`,
    [user.id],
  );
  return result.rows.map((row) => ({
    id: row.id,
    title: row.title,
    message: row.message,
    href: row.href,
    isRead: Boolean(row.is_read),
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export async function markNotificationRead(
  db: DbClient,
  user: AuthenticatedUser,
  notificationId: string,
): Promise<void> {
  const result = await db.query(
    `UPDATE in_app_notifications
        SET is_read = TRUE
      WHERE id = $1 AND recipient_id = $2`,
    [notificationId, user.id],
  );
  if (result.rowCount === 0) {
    throw new AppError(404, 'Notificação não encontrada.');
  }
}
