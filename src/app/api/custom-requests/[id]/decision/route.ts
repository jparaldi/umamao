import { NextResponse } from 'next/server';
import { getDb } from '../../../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../../../server/http';
import { decideCustomServiceRequest } from '../../../../../server/services/customServiceRequestService';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser(request);
    const { id } = await context.params;
    const body = await parseJsonBody(request);
    if (body.decision !== 'accept' && body.decision !== 'refuse') {
      return NextResponse.json({ error: 'Decisão inválida.' }, { status: 400 });
    }
    const result = await decideCustomServiceRequest(await getDb(), user, id, body.decision);
    return NextResponse.json({ request: result }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
