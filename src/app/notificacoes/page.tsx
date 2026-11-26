import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NotificationsView } from '../../components/notifications/NotificationsView';
import { getSessionUser, SESSION_COOKIE_NAME } from '../../server/auth/session';
import { getDb } from '../../server/db';
import { listMyNotifications } from '../../server/services/notificationService';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  const db = await getDb();
  const cookieStore = await cookies();
  const user = await getSessionUser(db, cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!user) {
    redirect('/entrar?next=/notificacoes');
  }
  const notifications = await listMyNotifications(db, user);
  return <NotificationsView user={user} initialNotifications={notifications} />;
}
