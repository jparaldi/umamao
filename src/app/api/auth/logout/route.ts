import { NextResponse } from 'next/server';
import { revokeSession } from '../../../../server/auth/session';
import { getDb } from '../../../../server/db';
import { clearSessionCookie, extractSessionToken, handleRouteError } from '../../../../server/http';

export async function POST(request: Request) {
  try {
    const db = await getDb();
    await revokeSession(db, extractSessionToken(request));
    const response = NextResponse.json({ ok: true }, { status: 200 });
    return clearSessionCookie(response, request);
  } catch (error) {
    return handleRouteError(error);
  }
}
