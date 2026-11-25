import { NextResponse } from 'next/server';
import { getDb } from '../../../../server/db';
import { handleRouteError, requireUser } from '../../../../server/http';
import { markNotificationRead } from '../../../../server/services/notificationService';
import { AppError } from '../../../../server/services/errors';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    if (!UUID_PATTERN.test(id)) {
      throw new AppError(404, 'Notificação não encontrada.');
    }
    await markNotificationRead(await getDb(), user, id);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
