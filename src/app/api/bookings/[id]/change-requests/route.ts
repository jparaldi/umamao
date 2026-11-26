import { NextResponse } from 'next/server';
import { getDb } from '../../../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../../../server/http';
import { createBookingChangeRequest } from '../../../../../server/services/bookingLifecycleService';
import { AppError } from '../../../../../server/services/errors';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    if (body.type !== 'cancel' && body.type !== 'reschedule') {
      throw new AppError(400, 'Tipo de solicitação inválido.');
    }
    const result = await createBookingChangeRequest(
      await getDb(),
      user,
      id,
      {
        type: body.type,
        targetSlotId: typeof body.targetSlotId === 'string' ? body.targetSlotId : undefined,
      },
    );
    return NextResponse.json({ changeRequest: result }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
