import { NextResponse } from 'next/server';
import { getDb } from '../../../server/db';
import { handleRouteError } from '../../../server/http';
import { searchProfessionals } from '../../../server/services/discoveryService';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const db = await getDb();
    const professionals = await searchProfessionals(db, {
      category: url.searchParams.get('category') ?? undefined,
      location: url.searchParams.get('location') ?? undefined,
      availability: url.searchParams.get('availability') ?? undefined,
      minRating: url.searchParams.get('minRating') ?? undefined,
      sort: url.searchParams.get('sort') ?? undefined,
      limit: url.searchParams.get('limit') ?? undefined,
    });
    return NextResponse.json({ professionals }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
