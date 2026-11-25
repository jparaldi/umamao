import { NextResponse } from 'next/server';
import { getSessionUser } from '../../../../server/auth/session';
import { getDb } from '../../../../server/db';
import { extractSessionToken, handleRouteError } from '../../../../server/http';

export async function GET(request: Request) {
  try {
    const db = await getDb();
    const user = await getSessionUser(db, extractSessionToken(request));
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
