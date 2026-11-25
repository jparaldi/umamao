import { NextResponse } from 'next/server';
import { getDb } from '../../../../server/db';
import { handleRouteError, parseJsonBody, requireUser } from '../../../../server/http';
import {
  getMyProfessionalProfile,
  updateProfessionalProfile,
} from '../../../../server/services/professionalProfileService';

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const profile = await getMyProfessionalProfile(await getDb(), user);
    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser(request);
    const body = await parseJsonBody(request);
    const profile = await updateProfessionalProfile(await getDb(), user, body);
    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
