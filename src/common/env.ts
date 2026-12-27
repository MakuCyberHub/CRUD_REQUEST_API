import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Load .env from the project root when present (Node 20.12+).
// Imported first in main.ts so variables are available before other modules run.
const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}
