import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { MyBookingsView } from '../../components/bookings/MyBookingsView';
import { getSessionUser, SESSION_COOKIE_NAME } from '../../server/auth/session';
import { getDb } from '../../server/db';
import { listCustomerBookings } from '../../server/services/bookingService';
import { listMyCustomServiceRequests } from '../../server/services/customServiceRequestService';

export const dynamic = 'force-dynamic';

export default async function MeusPedidosPage() {
  const db = await getDb();
  const cookieStore = await cookies();
  const user = await getSessionUser(db, cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!user) {
    redirect('/entrar?next=/meus-pedidos');
  }
  if (user.role !== 'customer') {
    redirect('/painel');
  }

  const [bookings, customRequests] = await Promise.all([
    listCustomerBookings(db, user),
    listMyCustomServiceRequests(db, user),
  ]);
  return <MyBookingsView user={user} bookings={bookings} customRequests={customRequests} />;
}
