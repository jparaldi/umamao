import { getRawDb, type DbClient } from './client';
import { applySchema } from './schema';
import { seedDemoData } from './seed';

const globalForInit = globalThis as typeof globalThis & {
  __umamaoInitPromises?: WeakMap<DbClient, Promise<void>>;
};

function getInitMap(): WeakMap<DbClient, Promise<void>> {
  if (!globalForInit.__umamaoInitPromises) {
    globalForInit.__umamaoInitPromises = new WeakMap<DbClient, Promise<void>>();
  }
  return globalForInit.__umamaoInitPromises;
}

export async function getDb(): Promise<DbClient> {
  const db = await getRawDb();
  const initMap = getInitMap();
  let initPromise = initMap.get(db);
  if (!initPromise) {
    const pending = (async () => {
      await applySchema(db);
      await seedDemoData(db);
    })().catch((error) => {
      if (initMap.get(db) === pending) {
        initMap.delete(db);
      }
      throw error;
    });
    initMap.set(db, pending);
    initPromise = pending;
  }
  await initPromise;
  return db;
}
