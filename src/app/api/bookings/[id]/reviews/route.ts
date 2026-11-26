import { NextResponse } from 'next/server';
import { getDb } from '../../../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../../../server/http';
import { createBookingReview } from '../../../../../server/services/bookingLifecycleService';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const result = await createBookingReview(await getDb(), user, id, {
      rating: typeof body.rating === 'number' ? body.rating : Number.NaN,
      text: typeof body.text === 'string' ? body.text : undefined,
    });
    return NextResponse.json({ review: result }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
