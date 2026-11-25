import { NextResponse } from 'next/server';
import { getDb } from '../../../../server/db';
import { handleRouteError, requireUser } from '../../../../server/http';
import { removeFavorite } from '../../../../server/services/favoritesService';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ professionalId: string }> },
) {
  try {
    const user = await requireUser(request);
    const { professionalId } = await params;
    const db = await getDb();
    await removeFavorite(db, user, professionalId);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
