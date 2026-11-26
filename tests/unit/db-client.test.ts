import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildPgPoolConfig,
  createFileOrRemoteDb,
  createMemoryDb,
  getDbBackendKind,
  getRawDb,
  resolveDatabaseUrl,
  setGlobalDbForTesting,
  type DbClient,
} from '../../src/server/db/client';
import { getDb } from '../../src/server/db';

const ENV_KEYS = [
  'DATABASE_URL',
  'POSTGRES_URL',
  'POSTGRES_PRISMA_URL',
  'POSTGRES_URL_NON_POOLING',
  'DATABASE_CA_CERT',
  'PG_POOL_MAX',
  'VERCEL',
] as const;

describe('server/db/client configuration and serverless resilience', () => {
  const originalEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {};

  for (const key of ENV_KEYS) {
    originalEnv[key] = process.env[key];
  }

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
    setGlobalDbForTesting(undefined);
    vi.restoreAllMocks();
  });

  it('resolves database URLs with Vercel Supabase fallbacks', () => {
    expect(resolveDatabaseUrl({})).toBeUndefined();
    expect(
      resolveDatabaseUrl({
        DATABASE_URL: '   ',
        POSTGRES_URL: 'postgres://u:p@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?sslmode=require',
      }),
    ).toBe('postgres://u:p@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?sslmode=require');

    expect(
      resolveDatabaseUrl({
        POSTGRES_PRISMA_URL: 'postgres://u:p@pooler.supabase.com:6543/postgres',
        POSTGRES_URL_NON_POOLING: 'postgres://u:p@db.ref.supabase.co:5432/postgres',
      }),
    ).toBe('postgres://u:p@pooler.supabase.com:6543/postgres');

    expect(
      resolveDatabaseUrl({
        POSTGRES_URL_NON_POOLING: 'postgres://u:p@db.ref.supabase.co:5432/postgres',
      }),
    ).toBe('postgres://u:p@db.ref.supabase.co:5432/postgres');

    expect(
      resolveDatabaseUrl({
        DATABASE_URL: 'postgres://primary',
        POSTGRES_URL: 'postgres://secondary',
      }),
    ).toBe('postgres://primary');

    expect(getDbBackendKind({})).toBe('pglite');
    expect(getDbBackendKind({ POSTGRES_URL: 'postgres://u:p@host:6543/postgres' })).toBe('postgresql');
  });

  it('preserves non-SSL local PostgreSQL connections', () => {
    const config = buildPgPoolConfig('postgres://umamao:secret@localhost:5432/umamao', {});
    expect(config.connectionString).toBe('postgres://umamao:secret@localhost:5432/umamao');
    expect(config.ssl).toBeUndefined();
    expect(config.connectionTimeoutMillis).toBe(10_000);
  });

  it('configures SSL safely for Supabase pooler URLs with sslmode=require', () => {
    const url =
      'postgres://postgres.proj:secret@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?sslmode=require&supa=base-pooler.x';
    const config = buildPgPoolConfig(url, { VERCEL: '1' });

    expect(config.ssl).toEqual({ rejectUnauthorized: false });
    expect(config.connectionString).not.toContain('sslmode=');
    expect(config.connectionString).toContain('supa=base-pooler.x');
    expect(config.max).toBe(3);
    expect(config.idleTimeoutMillis).toBe(10_000);
  });

  it('enables SSL automatically for Supabase hosts even without sslmode query param', () => {
    const config = buildPgPoolConfig(
      'postgresql://postgres.proj:secret@aws-0-us-east-1.pooler.supabase.com:6543/postgres',
      {},
    );
    expect(config.ssl).toEqual({ rejectUnauthorized: false });
  });

  it('supports strict CA certificate verification via DATABASE_CA_CERT', () => {
    const config = buildPgPoolConfig(
      'postgres://postgres.proj:secret@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?sslmode=require',
      { DATABASE_CA_CERT: '-----BEGIN CERTIFICATE-----\\nTEST\\n-----END CERTIFICATE-----' },
    );
    expect(config.connectionString).not.toContain('sslmode=');
    expect(config.ssl).toEqual({
      ca: '-----BEGIN CERTIFICATE-----\nTEST\n-----END CERTIFICATE-----',
      rejectUnauthorized: true,
    });
  });

  it('respects explicit sslmode=disable, sslmode=verify-full, and PG_POOL_MAX', () => {
    const disabled = buildPgPoolConfig('postgres://u:p@db.internal:5432/app?sslmode=disable', {
      PG_POOL_MAX: '5',
    });
    expect(disabled.ssl).toBe(false);
    expect(disabled.max).toBe(5);

    const strict = buildPgPoolConfig('postgres://u:p@db.example.com:5432/app?sslmode=verify-full', {
      PG_POOL_MAX: 'invalid',
    });
    expect(strict.connectionString).toContain('sslmode=verify-full');
    expect(strict.ssl).toBeUndefined();
    expect(strict.max).toBeUndefined();
  });

  it('fails fast on Vercel when no PostgreSQL URL is configured and allows retry after recovery', async () => {
    for (const key of ENV_KEYS) {
      delete process.env[key];
    }
    process.env.VERCEL = '1';

    await expect(createFileOrRemoteDb()).rejects.toThrow(/DATABASE_URL|POSTGRES_URL/i);
    await expect(getRawDb()).rejects.toThrow(/DATABASE_URL|POSTGRES_URL/i);

    // Ensure the failed promise was not permanently cached
    const memoryDb = await createMemoryDb();
    try {
      setGlobalDbForTesting(Promise.resolve(memoryDb));
      const resolved = await getRawDb();
      expect(resolved).toBe(memoryDb);
    } finally {
      await memoryDb.close();
    }
  });

  it('coalesces concurrent getDb initialization on the same client', async () => {
    const memoryDb = await createMemoryDb();
    const txSpy = vi.spyOn(memoryDb, 'transaction');
    setGlobalDbForTesting(Promise.resolve(memoryDb));

    try {
      const [first, second, third] = await Promise.all([getDb(), getDb(), getDb()]);
      expect(first).toBe(memoryDb);
      expect(second).toBe(memoryDb);
      expect(third).toBe(memoryDb);
      expect(txSpy).toHaveBeenCalledTimes(1);
    } finally {
      await memoryDb.close();
    }
  });

  it('retries getDb initialization if a transient initialization error occurs', async () => {
    const memoryDb = await createMemoryDb();
    const originalTx = memoryDb.transaction.bind(memoryDb);
    let failedOnce = false;
    const flakyDb: DbClient = {
      query: memoryDb.query.bind(memoryDb),
      exec: memoryDb.exec.bind(memoryDb),
      close: memoryDb.close.bind(memoryDb),
      async transaction(fn) {
        if (!failedOnce) {
          failedOnce = true;
          throw new Error('transient connection reset');
        }
        return originalTx(fn);
      },
    };
    setGlobalDbForTesting(Promise.resolve(flakyDb));

    try {
      await expect(getDb()).rejects.toThrow('transient connection reset');
      const recovered = await getDb();
      expect(recovered).toBe(flakyDb);
    } finally {
      await memoryDb.close();
    }
  });
});
