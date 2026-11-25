import { cookies } from 'next/headers';
import { DiscoveryView } from '../../components/discovery/DiscoveryView';
import { getSessionUser, SESSION_COOKIE_NAME } from '../../server/auth/session';
import { getDb } from '../../server/db';
import {
  searchProfessionals,
  type PublicProfessionalSummary,
} from '../../server/services/discoveryService';
import { listFavoriteIds } from '../../server/services/favoritesService';
import { AppError } from '../../server/services/errors';

export const dynamic = 'force-dynamic';

export default async function ProfissionaisPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    location?: string;
    availability?: string;
    minRating?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const db = await getDb();
  const cookieStore = await cookies();
  const user = await getSessionUser(db, cookieStore.get(SESSION_COOKIE_NAME)?.value);
  const favoriteIds =
    user?.role === 'customer' ? await listFavoriteIds(db, user) : [];

  let professionals: PublicProfessionalSummary[] = [];
  let error: string | null = null;

  try {
    professionals = await searchProfessionals(db, {
      category: params.category,
      location: params.location,
      availability: params.availability,
      minRating: params.minRating,
      sort: params.sort,
    });
  } catch (err) {
    error = err instanceof AppError ? err.message : 'Não foi possível carregar os profissionais.';
  }

  return (
    <DiscoveryView
      initialUser={user}
      initialProfessionals={professionals}
      initialFavoriteIds={favoriteIds}
      initialFilters={{
        category: params.category ?? '',
        location: params.location ?? '',
        availability: params.availability ?? '',
        minRating: params.minRating ?? '',
        sort: params.sort ?? 'recommended',
      }}
      initialError={error}
    />
  );
}
