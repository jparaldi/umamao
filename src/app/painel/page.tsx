import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ProfessionalPanelView } from '../../components/panel/ProfessionalPanelView';
import { BOOKING_PAGE_SIZE, parseBookingPage } from '../../domain/booking';
import { getSessionUser, SESSION_COOKIE_NAME } from '../../server/auth/session';
import { getDb } from '../../server/db';
import { listMyAvailability } from '../../server/services/availabilityService';
import { listProfessionalBookings } from '../../server/services/bookingService';
import { getProfessionalDashboardSummary } from '../../server/services/professionalDashboardService';

export const dynamic = 'force-dynamic';

export default async function PainelPage({ searchParams }: {
  searchParams: Promise<{ pagina?: string | string[] }>;
}) {
  const db = await getDb();
  const cookieStore = await cookies();
  const user = await getSessionUser(db, cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!user) {
    redirect('/entrar?next=/painel');
  }
  if (user.role !== 'professional') {
    redirect('/meus-pedidos');
  }

  const page = parseBookingPage((await searchParams).pagina);
  const [slots, bookings, summary] = await Promise.all([
    listMyAvailability(db, user),
    listProfessionalBookings(db, user, new Date(), page),
    getProfessionalDashboardSummary(db, user),
  ]);

  return (
    <ProfessionalPanelView
      key={page}
      user={user}
      initialSlots={slots}
      initialBookings={bookings.slice(0, BOOKING_PAGE_SIZE)}
      initialSummary={summary}
      page={page}
      hasNextPage={bookings.length > BOOKING_PAGE_SIZE}
    />
  );
}
