import { NextResponse } from 'next/server';
import { getDb } from '../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../server/http';
import {
  createCustomServiceRequest,
  listMyCustomServiceRequests,
} from '../../../server/services/customServiceRequestService';

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const requests = await listMyCustomServiceRequests(await getDb(), user);
    return NextResponse.json({ requests }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    const body = await parseJsonBody(request);
    const result = await createCustomServiceRequest(
      await getDb(),
      user,
      typeof body.professionalId === 'string' ? body.professionalId : '',
      body,
    );
    return NextResponse.json({ request: result }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
