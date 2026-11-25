import { NextResponse } from 'next/server';
import { getDb } from '../../../../../../server/db';
import { handleRouteError, requireUser } from '../../../../../../server/http';
import { confirmBookingCompletion } from '../../../../../../server/services/bookingLifecycleService';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    const result = await confirmBookingCompletion(await getDb(), user, id);
    return NextResponse.json({ booking: result }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
