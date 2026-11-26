import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ProfessionalPanelView } from '../../components/panel/ProfessionalPanelView';
import { getSessionUser, SESSION_COOKIE_NAME } from '../../server/auth/session';
import { getDb } from '../../server/db';
import { listMyAvailability } from '../../server/services/availabilityService';
import { listProfessionalBookings } from '../../server/services/bookingService';
import { getProfessionalDashboardSummary } from '../../server/services/professionalDashboardService';
import { getMyProfessionalProfile } from '../../server/services/professionalProfileService';
import { listMyCustomServiceRequests } from '../../server/services/customServiceRequestService';

export const dynamic = 'force-dynamic';

export default async function PainelPage() {
  const db = await getDb();
  const cookieStore = await cookies();
  const user = await getSessionUser(db, cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!user) {
    redirect('/entrar?next=/painel');
  }
  if (user.role !== 'professional') {
    redirect('/meus-pedidos');
  }

  const [slots, bookings, summary, profile, customRequests] = await Promise.all([
    listMyAvailability(db, user),
    listProfessionalBookings(db, user),
    getProfessionalDashboardSummary(db, user),
    getMyProfessionalProfile(db, user),
    listMyCustomServiceRequests(db, user),
  ]);

  return (
    <ProfessionalPanelView
      user={user}
      initialSlots={slots}
      initialBookings={bookings}
      initialSummary={summary}
      initialProfile={profile}
      initialCustomRequests={customRequests}
    />
  );
}
