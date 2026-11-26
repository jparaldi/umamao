import { NextResponse } from 'next/server';
import { getDb } from '../../../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../../../server/http';
import { saveBookingCompletion } from '../../../../../server/services/bookingService';
import { AppError } from '../../../../../server/services/errors';

const BOOKING_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    if (!BOOKING_ID.test(id)) throw new AppError(400, 'Identificador da solicitação inválido.');

    const { action } = await parseJsonBody(request);
    if (action !== 'report' && action !== 'confirm') {
      throw new AppError(400, 'Informe uma ação de conclusão válida.');
    }
    const booking = await saveBookingCompletion(await getDb(), user, id.toLowerCase(), action);
    return NextResponse.json({ booking });
  } catch (error) {
    return handleRouteError(error);
  }
}
