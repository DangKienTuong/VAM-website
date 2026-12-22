import { defineConfig } from 'drizzle-kit';

const host = process.env.DB_HOST || 'localhost';
const port = Number(process.env.DB_PORT || 3306);
const user = process.env.DB_USER || 'vamgroup_tu';
const password = process.env.DB_PASS || '';
const database = process.env.DB_NAME || 'vamgroup_vam';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'mysql',
  dbCredentials: {
    host,
    port,
    user,
    password,
    database,
  },
});
