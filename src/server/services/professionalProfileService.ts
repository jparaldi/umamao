import { validateProfessionalProfile } from '../../domain/professional-profile';
import type { AuthenticatedUser } from '../auth/session';
import type { DbClient, QueryResultRow } from '../db/client';
import { AppError } from './errors';

export interface MyProfessionalProfile extends QueryResultRow {
  name: string;
  email: string;
  bio: string;
  serviceRegion: string;
  phoneWhatsapp: string;
  categories: string[];
}

function assertProfessional(user: AuthenticatedUser): void {
  if (user.role !== 'professional') {
    throw new AppError(403, 'Apenas profissionais podem editar este perfil.');
  }
}

export async function getMyProfessionalProfile(
  db: DbClient,
  user: AuthenticatedUser,
): Promise<MyProfessionalProfile> {
  assertProfessional(user);
  const result = await db.query<MyProfessionalProfile>(
    `SELECT u.name, u.email, p.bio, p.service_region AS "serviceRegion",
            p.phone_whatsapp AS "phoneWhatsapp", p.categories
       FROM users u
       JOIN professional_profiles p ON p.user_id = u.id
      WHERE u.id = $1`,
    [user.id],
  );
  const profile = result.rows[0];
  if (!profile) {
    throw new AppError(404, 'Perfil profissional não encontrado.');
  }
  return profile;
}

export async function updateProfessionalProfile(
  db: DbClient,
  user: AuthenticatedUser,
  input: Record<string, unknown>,
): Promise<MyProfessionalProfile> {
  assertProfessional(user);
  const validated = validateProfessionalProfile(input);
  if (!validated.ok) {
    throw new AppError(400, validated.error);
  }

  const result = await db.transaction(async (tx) => {
    await tx.query(`UPDATE users SET name = $2 WHERE id = $1`, [
      user.id,
      validated.value.name,
    ]);
    await tx.query(
      `UPDATE professional_profiles
          SET bio = $2, service_region = $3, phone_whatsapp = $4, categories = $5
        WHERE user_id = $1`,
      [
        user.id,
        validated.value.bio,
        validated.value.serviceRegion,
        validated.value.phoneWhatsapp,
        validated.value.categories,
      ],
    );
    return tx.query<MyProfessionalProfile>(
      `SELECT u.name, u.email, p.bio, p.service_region AS "serviceRegion",
              p.phone_whatsapp AS "phoneWhatsapp", p.categories
         FROM users u
         JOIN professional_profiles p ON p.user_id = u.id
        WHERE u.id = $1`,
      [user.id],
    );
  });

  const profile = result.rows[0];
  if (!profile) {
    throw new AppError(404, 'Perfil profissional não encontrado.');
  }
  return profile;
}
