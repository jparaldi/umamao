import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import { createPostgresDb, type DbClient } from '../../src/server/db/client';

export const postgresTestUrl = process.env.UMAMAO_TEST_POSTGRES_URL;

export async function withPostgresConnections(
  run: (first: DbClient, second: DbClient) => Promise<void>,
) {
  const url = new URL(postgresTestUrl!);
  const admin = new Client({ connectionString: url.toString() });
  const schema = `closeout_${randomUUID().replaceAll('-', '')}`;
  await admin.connect();
  try {
    await admin.query(`CREATE SCHEMA ${schema}`);
    url.searchParams.set('options', `-c search_path=${schema}`);
    const first = createPostgresDb(url.toString());
    const second = createPostgresDb(url.toString());
    try {
      await run(first, second);
    } finally {
      await first.close();
      await second.close();
    }
  } finally {
    try {
      await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    } finally {
      await admin.end();
    }
  }
}
