#!/bin/sh
set -e

echo "[VAM] Waiting for MySQL at ${DB_HOST:-localhost}:${DB_PORT:-3306}..."
node -e "
const mysql = require('mysql2/promise');
(async () => {
  for (let i = 0; i < 30; i++) {
    try {
      const c = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'vamgroup_tu',
        password: process.env.DB_PASS || '',
        database: process.env.DB_NAME || 'vamgroup_vam',
      });
      await c.ping();
      await c.end();
      console.log('[VAM] MySQL is ready.');
      process.exit(0);
    } catch (e) {
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  console.error('[VAM] MySQL connection timeout.');
  process.exit(1);
})();
"

echo "[VAM] Pushing Drizzle schema to MySQL (${DB_NAME:-vamgroup_vam})..."
npx drizzle-kit push --force

echo "[VAM] Running idempotent seed..."
npx tsx src/db/seed.ts

echo "[VAM] Starting Next.js production server on port ${PORT:-3000}..."
exec node server.js
