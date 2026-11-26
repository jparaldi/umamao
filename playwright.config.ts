import { defineConfig } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dbPath = mkdtempSync(join(tmpdir(), 'umamao-e2e-'));

export default defineConfig({
  testDir: './tests/e2e',
  metadata: { bookingDatabaseDirectory: dbPath },
  globalSetup: './tests/e2e/fixtures/booking-closeout.ts',
  use: {
    baseURL: 'http://127.0.0.1:3100',
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: {
    command: 'npm start -- --hostname 127.0.0.1 --port 3100',
    url: 'http://127.0.0.1:3100',
    reuseExistingServer: false,
    env: { DATABASE_URL: '', UMAMAO_PG_DIR: dbPath },
  },
});
