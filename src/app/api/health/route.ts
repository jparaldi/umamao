import { NextResponse } from 'next/server';
import { getDb } from '../../../server/db';
import { getDbBackendKind } from '../../../server/db/client';
import { sanitizeErrorMessage } from '../../../server/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await getDb();
    await db.query('SELECT 1');
    return NextResponse.json(
      { status: 'ok', database: getDbBackendKind() },
      { status: 200, headers: { 'cache-control': 'no-store' } },
    );
  } catch (error) {
    console.error('[umamao/health]', sanitizeErrorMessage(error));
    return NextResponse.json(
      { status: 'error', error: 'Banco de dados indisponível.' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }
}
