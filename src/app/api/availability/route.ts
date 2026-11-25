import { NextResponse } from 'next/server';
import { getDb } from '../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../server/http';
import {
  addAvailabilitySlot,
  listMyAvailability,
} from '../../../server/services/availabilityService';

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const db = await getDb();
    const slots = await listMyAvailability(db, user);
    return NextResponse.json({ slots }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const body = await parseJsonBody(request);
    const db = await getDb();
    const slot = await addAvailabilitySlot(db, user, {
      startsAt: typeof body.startsAt === 'string' ? body.startsAt : '',
      endsAt: typeof body.endsAt === 'string' ? body.endsAt : '',
    });
    return NextResponse.json({ slot }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
