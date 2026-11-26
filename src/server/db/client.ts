import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { Pool, type PoolClient } from 'pg';

export interface QueryResultRow {
  [column: string]: unknown;
}

export interface DbQueryRunner {
  exec(sql: string): Promise<void>;
  query<T extends QueryResultRow = QueryResultRow>(
    sql: string,
    params?: unknown[],
  ): Promise<{ rows: T[]; rowCount: number }>;
}

export interface DbClient extends DbQueryRunner {
  transaction<T>(fn: (tx: DbQueryRunner) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

function wrapPgPool(pool: Pool): DbClient {
  return {
    async query<T extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]) {
      const result = await pool.query<T>(sql, params);
      return { rows: result.rows, rowCount: result.rowCount ?? result.rows.length };
    },
    async exec(sql: string) {
      await pool.query(sql);
    },
    async transaction<T>(fn: (tx: DbQueryRunner) => Promise<T>): Promise<T> {
      const client: PoolClient = await pool.connect();
      try {
        await client.query('BEGIN');
        const tx: DbQueryRunner = {
          async exec(sql) {
            await client.query(sql);
          },
          async query<R extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]) {
            const result = await client.query<R>(sql, params);
            return { rows: result.rows, rowCount: result.rowCount ?? result.rows.length };
          },
        };
        const value = await fn(tx);
        await client.query('COMMIT');
        return value;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
    async close() {
      await pool.end();
    },
  };
}

function wrapPGlite(pgLite: PGlite): DbClient {
  return {
    async query<T extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]) {
      const result = await pgLite.query<T>(sql, params);
      return { rows: result.rows, rowCount: result.affectedRows ?? result.rows.length };
    },
    async exec(sql: string) {
      await pgLite.exec(sql);
    },
    async transaction<T>(fn: (tx: DbQueryRunner) => Promise<T>): Promise<T> {
      return pgLite.transaction(async (rawTx) => {
        const tx: DbQueryRunner = {
          async exec(sql) {
            await rawTx.exec(sql);
          },
          async query<R extends QueryResultRow = QueryResultRow>(sql: string, params?: unknown[]) {
            const result = await rawTx.query<R>(sql, params);
            return { rows: result.rows, rowCount: result.affectedRows ?? result.rows.length };
          },
        };
        return fn(tx);
      });
    },
    async close() {
      await pgLite.close();
    },
  };
}

export async function createMemoryDb(): Promise<DbClient> {
  const pgLite = new PGlite();
  await pgLite.waitReady;
  return wrapPGlite(pgLite);
}

export function createPostgresDb(connectionString: string): DbClient {
  return wrapPgPool(new Pool({ connectionString }));
}

export async function createFileOrRemoteDb(): Promise<DbClient> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    return createPostgresDb(databaseUrl);
  }

  const dataDir = process.env.UMAMAO_PG_DIR?.trim() || path.join(process.cwd(), '.data', 'umamao-pg');
  fs.mkdirSync(path.dirname(dataDir), { recursive: true });
  const pgLite = new PGlite(dataDir);
  await pgLite.waitReady;
  return wrapPGlite(pgLite);
}

const globalForDb = globalThis as typeof globalThis & {
  __umamaoDbPromise?: Promise<DbClient>;
};

export function getRawDb(): Promise<DbClient> {
  if (!globalForDb.__umamaoDbPromise) {
    globalForDb.__umamaoDbPromise = createFileOrRemoteDb();
  }
  return globalForDb.__umamaoDbPromise;
}

export function setGlobalDbForTesting(dbPromise: Promise<DbClient> | undefined): void {
  globalForDb.__umamaoDbPromise = dbPromise;
}
