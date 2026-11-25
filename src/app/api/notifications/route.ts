import { NextResponse } from 'next/server';
import { getDb } from '../../../server/db';
import { handleRouteError, requireUser } from '../../../server/http';
import { listMyNotifications } from '../../../server/services/notificationService';

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const notifications = await listMyNotifications(await getDb(), user);
    return NextResponse.json({ notifications }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
