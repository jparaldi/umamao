import { NextResponse } from 'next/server';
import { getDb } from '../../../../server/db';
import { handleRouteError, requireUser } from '../../../../server/http';
import { deleteAvailabilitySlot } from '../../../../server/services/availabilityService';

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    const db = await getDb();
    await deleteAvailabilitySlot(db, user, id);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
