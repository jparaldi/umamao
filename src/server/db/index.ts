import { getRawDb, type DbClient } from './client';
import { applySchema } from './schema';
import { seedDemoData } from './seed';

const globalForInit = globalThis as typeof globalThis & {
  __umamaoInitializedDb?: WeakSet<DbClient>;
};

function getInitSet(): WeakSet<DbClient> {
  if (!globalForInit.__umamaoInitializedDb) {
    globalForInit.__umamaoInitializedDb = new WeakSet<DbClient>();
  }
  return globalForInit.__umamaoInitializedDb;
}

export async function getDb(): Promise<DbClient> {
  const db = await getRawDb();
  const initialized = getInitSet();
  if (!initialized.has(db)) {
    await applySchema(db);
    await seedDemoData(db);
    initialized.add(db);
  }
  return db;
}
