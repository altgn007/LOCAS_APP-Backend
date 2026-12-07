import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Runs before every e2e file. Values already in the environment win (CI sets
// the DB_* variables); the rest of the database settings come from .env.
// The suite empties its database, so it must never point at the dev one.
process.env.NODE_ENV = 'test';
process.env.DB_NAME = process.env.TEST_DB_NAME ?? 'locas_test';
process.env.SEED_DEMO = 'false';
process.env.JWT_SECRET ??= 'e2e-secret-that-is-at-least-32-characters-long';
process.env.UPLOAD_DIR = mkdtempSync(join(tmpdir(), 'locas-uploads-'));
// Mail is replaced by a fake in the tests; never reach a real SMTP server.
delete process.env.SMTP_HOST;
