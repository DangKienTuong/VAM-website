import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema';

const globalForDb = globalThis as unknown as {
  vamPool?: mysql.Pool;
};

export const pool =
  globalForDb.vamPool ??
  mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'vamgroup_tu',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'vamgroup_vam',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4',
    timezone: 'Z',
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDb.vamPool = pool;
}

export const db = drizzle(pool, { schema, mode: 'default' });
export type Database = typeof db;
