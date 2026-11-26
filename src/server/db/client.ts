import fs from 'node:fs';
import path from 'node:path';
import type { PGlite } from '@electric-sql/pglite';
import { Pool, type PoolClient, type PoolConfig } from 'pg';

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

const DATABASE_URL_ENV_KEYS = [
  'DATABASE_URL',
  'POSTGRES_URL',
  'POSTGRES_PRISMA_URL',
  'POSTGRES_URL_NON_POOLING',
] as const;

type EnvSource = Readonly<Record<string, string | undefined>>;

export function resolveDatabaseUrl(env: EnvSource = process.env): string | undefined {
  for (const key of DATABASE_URL_ENV_KEYS) {
    const value = env[key]?.trim();
    if (value) {
      return value;
    }
  }
  return undefined;
}

export function getDbBackendKind(env: EnvSource = process.env): 'postgresql' | 'pglite' {
  return resolveDatabaseUrl(env) ? 'postgresql' : 'pglite';
}

function isVercelRuntime(env: EnvSource): boolean {
  return env.VERCEL === '1' || env.VERCEL === 'true';
}

function isSupabaseHost(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return normalized.endsWith('.supabase.co') || normalized.endsWith('.pooler.supabase.com');
}

function parsePositiveInt(raw: string | undefined): number | undefined {
  const trimmed = raw?.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) {
    return undefined;
  }
  const parsed = Number.parseInt(trimmed, 10);
  return parsed > 0 ? parsed : undefined;
}

function stripSslModeParams(url: URL): string {
  url.searchParams.delete('sslmode');
  url.searchParams.delete('uselibpqcompat');
  return url.toString();
}

export function buildPgPoolConfig(
  connectionString: string,
  env: EnvSource = process.env,
): PoolConfig {
  const config: PoolConfig = {
    connectionString,
    connectionTimeoutMillis: 10_000,
  };

  const configuredMax = parsePositiveInt(env.PG_POOL_MAX);
  if (configuredMax !== undefined) {
    config.max = configuredMax;
  } else if (isVercelRuntime(env)) {
    config.max = 3;
    config.idleTimeoutMillis = 10_000;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(connectionString);
  } catch {
    return config;
  }

  const sslMode = parsedUrl.searchParams.get('sslmode')?.toLowerCase();
  const caCert = env.DATABASE_CA_CERT?.trim().replace(/\\n/g, '\n');

  if (sslMode === 'disable') {
    config.connectionString = stripSslModeParams(parsedUrl);
    config.ssl = false;
    return config;
  }

  if (caCert) {
    config.connectionString = stripSslModeParams(parsedUrl);
    config.ssl = { ca: caCert, rejectUnauthorized: true };
    return config;
  }

  if (sslMode === 'verify-full' || sslMode === 'verify-ca') {
    return config;
  }

  // pg@8 overrides config.ssl when connectionString includes sslmode=require,
  // treating it as verify-full and failing against Supabase Supavisor's cert chain.
  if (
    sslMode === 'require' ||
    sslMode === 'prefer' ||
    sslMode === 'no-verify' ||
    isSupabaseHost(parsedUrl.hostname)
  ) {
    config.connectionString = stripSslModeParams(parsedUrl);
    config.ssl = { rejectUnauthorized: false };
  }

  return config;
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

async function loadPGliteConstructor() {
  const mod = await import('@electric-sql/pglite');
  return mod.PGlite;
}

export async function createMemoryDb(): Promise<DbClient> {
  const PGliteCtor = await loadPGliteConstructor();
  const pgLite = new PGliteCtor();
  await pgLite.waitReady;
  return wrapPGlite(pgLite);
}

export function createPostgresDb(connectionString: string): DbClient {
  return wrapPgPool(new Pool(buildPgPoolConfig(connectionString)));
}

export async function createFileOrRemoteDb(): Promise<DbClient> {
  const databaseUrl = resolveDatabaseUrl(process.env);
  if (databaseUrl) {
    return createPostgresDb(databaseUrl);
  }

  if (isVercelRuntime(process.env)) {
    throw new Error(
      'Banco PostgreSQL não configurado na Vercel. Defina DATABASE_URL ou conecte o Supabase (POSTGRES_URL) nas variáveis de ambiente do projeto.',
    );
  }

  const PGliteCtor = await loadPGliteConstructor();
  const dataDir = process.env.UMAMAO_PG_DIR?.trim() || path.join(process.cwd(), '.data', 'umamao-pg');
  fs.mkdirSync(path.dirname(dataDir), { recursive: true });
  const pgLite = new PGliteCtor(dataDir);
  await pgLite.waitReady;
  return wrapPGlite(pgLite);
}

const globalForDb = globalThis as typeof globalThis & {
  __umamaoDbPromise?: Promise<DbClient>;
};

export function getRawDb(): Promise<DbClient> {
  if (!globalForDb.__umamaoDbPromise) {
    const pending = createFileOrRemoteDb().catch((error) => {
      if (globalForDb.__umamaoDbPromise === pending) {
        globalForDb.__umamaoDbPromise = undefined;
      }
      throw error;
    });
    globalForDb.__umamaoDbPromise = pending;
  }
  return globalForDb.__umamaoDbPromise;
}

export function setGlobalDbForTesting(dbPromise: Promise<DbClient> | undefined): void {
  globalForDb.__umamaoDbPromise = dbPromise;
}
