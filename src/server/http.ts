import { NextResponse } from 'next/server';
import {
  getSessionUser,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  type AuthenticatedUser,
} from './auth/session';
import { getDb } from './db';
import { AppError } from './services/errors';

export function extractSessionToken(request: Request): string | undefined {
  const cookieHeader = request.headers.get('cookie');
  if (!cookieHeader) {
    return undefined;
  }
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const [rawName, ...rest] = pair.trim().split('=');
    if (rawName === SESSION_COOKIE_NAME) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return undefined;
}

export async function parseJsonBody(request: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new AppError(400, 'Corpo da requisição JSON inválido.');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, 'Corpo da requisição deve ser um objeto JSON.');
  }
  return body as Record<string, unknown>;
}

export async function requireUser(request: Request): Promise<AuthenticatedUser> {
  const db = await getDb();
  const token = extractSessionToken(request);
  const user = await getSessionUser(db, token);
  if (!user) {
    throw new AppError(401, 'Você precisa entrar na sua conta para realizar esta ação.');
  }
  return user;
}

function isHttpsRequest(request: Request): boolean {
  return (
    request.url.startsWith('https://') || request.headers.get('x-forwarded-proto') === 'https'
  );
}

export function attachSessionCookie(
  response: NextResponse,
  request: Request,
  token: string,
): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(request),
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse, request: Request): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttpsRequest(request),
    path: '/',
    maxAge: 0,
  });
  return response;
}

export function sanitizeErrorMessage(error: unknown): string {
  const redact = (value: string) => value.replace(/postgres(?:ql)?:\/\/\S+/gi, 'postgresql://[redacted]');
  if (error instanceof Error) {
    const code = 'code' in error && typeof error.code === 'string' ? ` (${error.code})` : '';
    return `${error.name}${code}: ${redact(error.message)}`;
  }
  return redact(String(error));
}

export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error('[umamao/api]', sanitizeErrorMessage(error));
  return NextResponse.json(
    { error: 'Ocorreu um erro interno ao processar sua solicitação.' },
    { status: 500 },
  );
}
