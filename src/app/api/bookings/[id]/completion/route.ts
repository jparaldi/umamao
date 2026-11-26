import { NextResponse } from 'next/server';
import { getDb } from '../../../../../server/db';
import { handleRouteError, requireUser } from '../../../../../server/http';
import { proposeBookingCompletion } from '../../../../../server/services/bookingLifecycleService';
import { saveBookingCompletion } from '../../../../../server/services/bookingService';
import { AppError } from '../../../../../server/services/errors';

const BOOKING_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    const rawBody = await request.text();
    if (!rawBody.trim()) {
      const result = await proposeBookingCompletion(await getDb(), user, id);
      return NextResponse.json({ booking: result }, { status: 200 });
    }

    if (!BOOKING_ID.test(id)) {
      throw new AppError(400, 'Identificador da solicitação inválido.');
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      throw new AppError(400, 'Corpo da requisição JSON inválido.');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new AppError(400, 'Corpo da requisição deve ser um objeto JSON.');
    }

    const action = (parsed as Record<string, unknown>).action;
    if (action !== 'report' && action !== 'confirm') {
      throw new AppError(400, 'Informe uma ação de conclusão válida.');
    }

    const booking = await saveBookingCompletion(await getDb(), user, id.toLowerCase(), action);
    return NextResponse.json({ booking });
  } catch (error) {
    return handleRouteError(error);
  }
}
