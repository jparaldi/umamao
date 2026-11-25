import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '../../src/server/auth/password';
import {
  createSession,
  getSessionUser,
  hashSessionToken,
  revokeSession,
} from '../../src/server/auth/session';
import { createMemoryDb, type DbClient } from '../../src/server/db/client';
import { applySchema } from '../../src/server/db/schema';

describe('server/auth/password & session', () => {
  let db: DbClient | undefined;

  afterEach(async () => {
    if (db) {
      await db.close();
      db = undefined;
    }
  });

  it('hashes passwords with unique per-user salts and verifies timing-safely', () => {
    const hashA = hashPassword('minhaSenha123');
    const hashB = hashPassword('minhaSenha123');
    expect(hashA).not.toBe(hashB);
    expect(verifyPassword('minhaSenha123', hashA)).toBe(true);
    expect(verifyPassword('outraSenha', hashA)).toBe(false);
    expect(verifyPassword('minhaSenha123', 'malformed')).toBe(false);
  });

  it('stores only hashed session tokens, enforces expiry, and revokes on logout', async () => {
    db = await createMemoryDb();
    await applySchema(db);
    const userId = randomUUID();
    await db.query(
      `INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, 'Ana', 'ana@test.com', $2, 'customer')`,
      [userId, hashPassword('senha12345')],
    );

    const now = new Date('2026-11-25T15:00:00Z');
    const { token } = await createSession(db, userId, now);

    // Raw token is NOT stored in DB
    const stored = await db.query<{ token_hash: string }>(`SELECT token_hash FROM sessions`);
    expect(stored.rows[0]?.token_hash).toBe(hashSessionToken(token));
    expect(stored.rows[0]?.token_hash).not.toBe(token);

    // Valid session resolves user
    const user = await getSessionUser(db, token, new Date('2026-11-26T15:00:00Z'));
    expect(user).toEqual({
      id: userId,
      name: 'Ana',
      email: 'ana@test.com',
      role: 'customer',
      isDemo: false,
    });

    // Expired session returns null
    const expired = await getSessionUser(db, token, new Date('2026-12-10T15:00:00Z'));
    expect(expired).toBeNull();

    // Revoking invalidates immediately
    await revokeSession(db, token);
    expect(await getSessionUser(db, token, now)).toBeNull();
  });
});
