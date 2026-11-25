import { NextResponse } from 'next/server';
import { getDb } from '../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../server/http';
import {
  createBookingRequest,
  listCustomerBookings,
  listProfessionalBookings,
} from '../../../server/services/bookingService';

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const db = await getDb();
    if (user.role === 'customer') {
      const bookings = await listCustomerBookings(db, user);
      return NextResponse.json({ role: 'customer', bookings }, { status: 200 });
    }
    const bookings = await listProfessionalBookings(db, user);
    return NextResponse.json({ role: 'professional', bookings }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const body = await parseJsonBody(request);
    const db = await getDb();
    const booking = await createBookingRequest(db, user, {
      professionalId: typeof body.professionalId === 'string' ? body.professionalId : '',
      slotId: typeof body.slotId === 'string' ? body.slotId : '',
      categoryId: typeof body.categoryId === 'string' ? body.categoryId : '',
      notes: typeof body.notes === 'string' ? body.notes : undefined,
    });
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
