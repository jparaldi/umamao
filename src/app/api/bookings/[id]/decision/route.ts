import { NextResponse } from 'next/server';
import { getDb } from '../../../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../../../server/http';
import { decideBooking } from '../../../../../server/services/bookingService';
import { AppError } from '../../../../../server/services/errors';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    const decision = body.decision;
    if (decision !== 'accept' && decision !== 'refuse') {
      throw new AppError(400, 'Informe uma decisão válida: accept ou refuse.');
    }
    const reason = typeof body.reason === 'string' ? body.reason : undefined;
    const db = await getDb();
    const booking = await decideBooking(db, user, id, decision, reason);
    return NextResponse.json({ booking }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
