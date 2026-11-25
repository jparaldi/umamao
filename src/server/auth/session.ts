import { createHash, randomBytes } from 'node:crypto';
import type { UserRole } from '../../domain/auth';
import type { DbClient } from '../db/client';

export const SESSION_COOKIE_NAME = 'umamao_session';
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isDemo: boolean;
}

export function hashSessionToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

export async function createSession(
  db: DbClient,
  userId: string,
  now: Date = new Date(),
): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);

  await db.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)`,
    [tokenHash, userId, expiresAt.toISOString()],
  );

  return { token, expiresAt };
}

export async function getSessionUser(
  db: DbClient,
  rawToken: string | undefined,
  now: Date = new Date(),
): Promise<AuthenticatedUser | null> {
  if (!rawToken || rawToken.length < 16) {
    return null;
  }
  const tokenHash = hashSessionToken(rawToken);
  const result = await db.query<{
    id: string;
    name: string;
    email: string;
    role: UserRole;
    is_demo: boolean;
  }>(
    `SELECT u.id, u.name, u.email, u.role, u.is_demo
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1 AND s.expires_at > $2`,
    [tokenHash, now.toISOString()],
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    isDemo: Boolean(row.is_demo),
  };
}

export async function revokeSession(db: DbClient, rawToken: string | undefined): Promise<void> {
  if (!rawToken) {
    return;
  }
  await db.query(`DELETE FROM sessions WHERE token_hash = $1`, [hashSessionToken(rawToken)]);
}
