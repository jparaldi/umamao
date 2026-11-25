import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { ProfessionalProfileView } from '../../../components/profile/ProfessionalProfileView';
import { getSessionUser, SESSION_COOKIE_NAME } from '../../../server/auth/session';
import { getDb } from '../../../server/db';
import { getPublicProfessionalById } from '../../../server/services/discoveryService';
import { listFavoriteIds } from '../../../server/services/favoritesService';

export const dynamic = 'force-dynamic';

export default async function ProfessionalProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = await getDb();
  const [professional, cookieStore] = await Promise.all([
    getPublicProfessionalById(db, id),
    cookies(),
  ]);

  if (!professional) {
    notFound();
  }

  const user = await getSessionUser(db, cookieStore.get(SESSION_COOKIE_NAME)?.value);
  const favoriteIds =
    user?.role === 'customer' ? await listFavoriteIds(db, user) : [];

  return (
    <ProfessionalProfileView
      initialUser={user}
      initialFavorite={favoriteIds.includes(professional.id)}
      professional={professional}
    />
  );
}
