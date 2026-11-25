import { NextResponse } from 'next/server';
import { getDb } from '../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../server/http';
import {
  addFavorite,
  listFavoriteProfessionals,
} from '../../../server/services/favoritesService';

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const db = await getDb();
    const favorites = await listFavoriteProfessionals(db, user);
    return NextResponse.json({ favorites }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const body = await parseJsonBody(request);
    const db = await getDb();
    await addFavorite(
      db,
      user,
      typeof body.professionalId === 'string' ? body.professionalId : '',
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
