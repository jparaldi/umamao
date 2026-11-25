import { NextResponse } from 'next/server';
import { getDb } from '../../../../server/db';
import { handleRouteError } from '../../../../server/http';
import { getPublicProfessionalById } from '../../../../server/services/discoveryService';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const db = await getDb();
    const professional = await getPublicProfessionalById(db, id);
    if (!professional) {
      return NextResponse.json({ error: 'Profissional não encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ professional }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
