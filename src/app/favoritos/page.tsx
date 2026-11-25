import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { FavoritesView } from '../../components/favorites/FavoritesView';
import { getSessionUser, SESSION_COOKIE_NAME } from '../../server/auth/session';
import { getDb } from '../../server/db';
import { listFavoriteProfessionals } from '../../server/services/favoritesService';

export const dynamic = 'force-dynamic';

export default async function FavoritosPage() {
  const db = await getDb();
  const cookieStore = await cookies();
  const user = await getSessionUser(db, cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!user) {
    redirect('/entrar?next=/favoritos');
  }
  if (user.role !== 'customer') {
    redirect('/painel');
  }

  const favorites = await listFavoriteProfessionals(db, user);
  return <FavoritesView user={user} initialFavorites={favorites} />;
}
