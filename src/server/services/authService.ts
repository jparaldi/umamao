import { randomUUID } from 'node:crypto';
import { validateLoginInput, validateRegisterInput, type UserRole } from '../../domain/auth';
import { hashPassword, verifyPassword } from '../auth/password';
import { createSession, type AuthenticatedUser } from '../auth/session';
import type { DbClient } from '../db/client';
import { AppError, isPgUniqueViolation } from './errors';

export interface AuthResult {
  user: AuthenticatedUser;
  sessionToken: string;
  expiresAt: Date;
}

export async function registerUser(
  db: DbClient,
  rawInput: Record<string, unknown>,
): Promise<AuthResult> {
  const validated = validateRegisterInput(rawInput);
  if (!validated.ok) {
    throw new AppError(400, validated.error);
  }
  const input = validated.value;
  const userId = randomUUID();
  const passwordHash = hashPassword(input.password);

  try {
    await db.transaction(async (tx) => {
      await tx.query(
        `INSERT INTO users (id, name, email, password_hash, role, is_demo)
         VALUES ($1, $2, $3, $4, $5, FALSE)`,
        [userId, input.name, input.email, passwordHash, input.role],
      );

      if (input.role === 'professional') {
        await tx.query(
          `INSERT INTO professional_profiles
            (user_id, bio, service_region, phone_whatsapp, categories, is_demo)
           VALUES ($1, $2, $3, $4, $5, FALSE)`,
          [userId, input.bio, input.serviceRegion, input.phoneWhatsapp, input.categories],
        );
      }
    });
  } catch (error) {
    if (isPgUniqueViolation(error)) {
      throw new AppError(409, 'Já existe uma conta cadastrada com este e-mail.');
    }
    throw error;
  }

  const { token, expiresAt } = await createSession(db, userId);
  return {
    user: {
      id: userId,
      name: input.name,
      email: input.email,
      role: input.role,
      isDemo: false,
    },
    sessionToken: token,
    expiresAt,
  };
}

export async function loginUser(
  db: DbClient,
  rawInput: Record<string, unknown>,
): Promise<AuthResult> {
  const validated = validateLoginInput(rawInput);
  if (!validated.ok) {
    throw new AppError(400, validated.error);
  }
  const { email, password } = validated.value;

  const result = await db.query<{
    id: string;
    name: string;
    email: string;
    password_hash: string;
    role: UserRole;
    is_demo: boolean;
  }>(
    `SELECT id, name, email, password_hash, role, is_demo FROM users WHERE email = $1`,
    [email],
  );

  const row = result.rows[0];
  if (!row || !verifyPassword(password, row.password_hash)) {
    throw new AppError(401, 'E-mail ou senha inválidos.');
  }

  const { token, expiresAt } = await createSession(db, row.id);
  return {
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      isDemo: Boolean(row.is_demo),
    },
    sessionToken: token,
    expiresAt,
  };
}
