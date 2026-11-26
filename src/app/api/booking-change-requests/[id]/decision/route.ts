import { NextResponse } from 'next/server';
import { getDb } from '../../../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../../../server/http';
import { decideBookingChangeRequest } from '../../../../../server/services/bookingLifecycleService';
import { AppError } from '../../../../../server/services/errors';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    if (body.decision !== 'accept' && body.decision !== 'refuse') {
      throw new AppError(400, 'Informe uma decisão válida.');
    }
    const result = await decideBookingChangeRequest(
      await getDb(),
      user,
      id,
      body.decision,
      typeof body.reason === 'string' ? body.reason : undefined,
    );
    return NextResponse.json({ changeRequest: result }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
