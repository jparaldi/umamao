import { randomUUID } from 'node:crypto';
import { validateCustomServiceRequest } from '../../domain/custom-service-request';
import type { AuthenticatedUser } from '../auth/session';
import type { DbClient, QueryResultRow } from '../db/client';
import { AppError } from './errors';
import { createInAppNotification } from './notificationService';

export type CustomServiceRequestStatus = 'pending' | 'accepted' | 'refused';

export interface CustomServiceRequestItem extends QueryResultRow {
  id: string;
  title: string;
  details: string;
  status: CustomServiceRequestStatus;
  createdAt: string;
  decidedAt: string | null;
  participantName: string;
  participantId: string;
  participantRole: 'customer' | 'professional';
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createCustomServiceRequest(
  db: DbClient,
  user: AuthenticatedUser,
  professionalId: string,
  rawInput: Record<string, unknown>,
  now: Date = new Date(),
): Promise<{ id: string; status: 'pending' }> {
  if (user.role !== 'customer') {
    throw new AppError(403, 'Apenas clientes podem enviar pedidos personalizados.');
  }
  const validated = validateCustomServiceRequest(rawInput);
  if (!validated.ok) {
    throw new AppError(400, validated.error);
  }
  if (!UUID_PATTERN.test(professionalId)) {
    throw new AppError(404, 'Profissional não encontrado.');
  }
  const id = randomUUID();
  await db.transaction(async (tx) => {
    const professional = await tx.query<{ user_id: string }>(
      `SELECT user_id FROM professional_profiles WHERE user_id = $1`,
      [professionalId],
    );
    if (!professional.rows[0]) {
      throw new AppError(404, 'Profissional não encontrado.');
    }
    await tx.query(
      `INSERT INTO custom_service_requests
         (id, customer_id, professional_id, title, details, status, created_at)
       VALUES ($1, $2, $3, $4, $5, 'pending', $6)`,
      [id, user.id, professionalId, validated.value.title, validated.value.details, now.toISOString()],
    );
    await createInAppNotification(tx, {
      recipientId: professionalId,
      title: 'Novo pedido personalizado',
      message: `Cliente enviou: ${validated.value.title}`,
      href: '/painel',
    }, now);
  });
  return { id, status: 'pending' };
}

export async function decideCustomServiceRequest(
  db: DbClient,
  user: AuthenticatedUser,
  requestId: string,
  decision: 'accept' | 'refuse',
  now: Date = new Date(),
): Promise<{ id: string; status: 'accepted' | 'refused' }> {
  if (user.role !== 'professional') {
    throw new AppError(403, 'Apenas o profissional responsável pode decidir este pedido.');
  }
  if (!UUID_PATTERN.test(requestId)) {
    throw new AppError(404, 'Pedido personalizado não encontrado.');
  }
  return db.transaction(async (tx) => {
    const result = await tx.query<{
      id: string;
      professional_id: string;
      customer_id: string;
      status: CustomServiceRequestStatus;
    }>(
      `SELECT id, professional_id, customer_id, status
         FROM custom_service_requests
        WHERE id = $1
        FOR UPDATE`,
      [requestId],
    );
    const request = result.rows[0];
    if (!request) {
      throw new AppError(404, 'Pedido personalizado não encontrado.');
    }
    if (request.professional_id !== user.id) {
      throw new AppError(403, 'Você não tem permissão para decidir este pedido.');
    }
    if (request.status !== 'pending') {
      throw new AppError(409, 'Este pedido personalizado já foi decidido.');
    }

    const status = decision === 'accept' ? 'accepted' : 'refused';
    await tx.query(
      `UPDATE custom_service_requests SET status = $2, decided_at = $3 WHERE id = $1`,
      [request.id, status, now.toISOString()],
    );
    await createInAppNotification(tx, {
      recipientId: request.customer_id,
      title: 'Resposta ao pedido personalizado',
      message:
        status === 'accepted'
          ? 'O profissional aceitou seu pedido personalizado.'
          : 'O profissional recusou seu pedido personalizado.',
      href: '/meus-pedidos',
    }, now);
    return { id: request.id, status };
  });
}

export async function listMyCustomServiceRequests(
  db: DbClient,
  user: AuthenticatedUser,
): Promise<CustomServiceRequestItem[]> {
  const isCustomer = user.role === 'customer';
  const result = await db.query<{
    id: string;
    title: string;
    details: string;
    status: CustomServiceRequestStatus;
    created_at: Date | string;
    decided_at: Date | string | null;
    participant_name: string;
    participant_id: string;
  }>(
    `SELECT r.id, r.title, r.details, r.status, r.created_at, r.decided_at,
            u.name AS participant_name,
            u.id AS participant_id
       FROM custom_service_requests r
       JOIN users u ON u.id = ${isCustomer ? 'r.professional_id' : 'r.customer_id'}
      WHERE r.${isCustomer ? 'customer' : 'professional'}_id = $1
      ORDER BY (r.status = 'pending') DESC, r.created_at DESC
      LIMIT 50`,
    [user.id],
  );

  return result.rows.map((row) => ({
    id: row.id,
    title: row.title,
    details: row.details,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    decidedAt: row.decided_at ? new Date(row.decided_at).toISOString() : null,
    participantName: row.participant_name,
    participantId: row.participant_id,
    participantRole: isCustomer ? 'professional' : 'customer',
  }));
}
