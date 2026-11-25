import { NextResponse } from 'next/server';
import { getDb } from '../../../../server/db';
import { attachSessionCookie, handleRouteError, parseJsonBody } from '../../../../server/http';
import { registerUser } from '../../../../server/services/authService';

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const db = await getDb();
    const result = await registerUser(db, body);
    const response = NextResponse.json({ user: result.user }, { status: 201 });
    return attachSessionCookie(response, request, result.sessionToken);
  } catch (error) {
    return handleRouteError(error);
  }
}
