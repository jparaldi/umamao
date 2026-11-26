import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { MyBookingsView } from '../../components/bookings/MyBookingsView';
import { BOOKING_PAGE_SIZE, parseBookingPage } from '../../domain/booking';
import { getSessionUser, SESSION_COOKIE_NAME } from '../../server/auth/session';
import { getDb } from '../../server/db';
import { listCustomerBookings } from '../../server/services/bookingService';
import { listMyCustomServiceRequests } from '../../server/services/customServiceRequestService';

export const dynamic = 'force-dynamic';

export default async function MeusPedidosPage({ searchParams }: {
  searchParams: Promise<{ pagina?: string | string[] }>;
}) {
  const db = await getDb();
  const cookieStore = await cookies();
  const user = await getSessionUser(db, cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!user) {
    redirect('/entrar?next=/meus-pedidos');
  }
  if (user.role !== 'customer') {
    redirect('/painel');
  }

  const page = parseBookingPage((await searchParams).pagina);
  const [bookings, customRequests] = await Promise.all([
    listCustomerBookings(db, user, new Date(), page),
    listMyCustomServiceRequests(db, user),
  ]);
  return (
    <MyBookingsView
      key={page}
      user={user}
      bookings={bookings.slice(0, BOOKING_PAGE_SIZE)}
      customRequests={customRequests}
      page={page}
      hasNextPage={bookings.length > BOOKING_PAGE_SIZE}
    />
  );
}
