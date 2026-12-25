import { defineConfig } from 'prisma/config';
import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });

const databaseUrl = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL;
const isGenerateCommand = process.env.npm_lifecycle_event === 'generate' || process.argv.includes('generate');
if (!databaseUrl && !isGenerateCommand) {
  throw new Error('DIRECT_DATABASE_URL or DATABASE_URL is required for database migrations. Client generation does not need a database connection.');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: databaseUrl || 'postgresql://postgres:postgres@localhost:5432/cloud_cost_pulse' },
});
