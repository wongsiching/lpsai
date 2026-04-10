import mysql from 'mysql2/promise';
import { readFileSync } from 'fs';

const url = process.env.DATABASE_URL;
if (!url) { console.error('No DATABASE_URL'); process.exit(1); }

const conn = await mysql.createConnection(url);

// Read the migration SQL
const sql = readFileSync('./drizzle/0001_magenta_mentallo.sql', 'utf-8');

// Split by statement-breakpoint and execute each statement
const statements = sql.split('--> statement-breakpoint').map(s => s.trim()).filter(Boolean);

console.log(`Executing ${statements.length} statements...`);

for (let i = 0; i < statements.length; i++) {
  const stmt = statements[i];
  try {
    await conn.execute(stmt);
    console.log(`✓ Statement ${i + 1} OK`);
  } catch (err) {
    if (err.code === 'ER_TABLE_EXISTS_ERROR') {
      console.log(`⚠ Statement ${i + 1} - Table already exists, skipping`);
    } else {
      console.error(`✗ Statement ${i + 1} FAILED:`, err.message);
      console.error('SQL:', stmt.substring(0, 100));
    }
  }
}

// Mark migration as applied
try {
  await conn.execute(
    "INSERT IGNORE INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)",
    ['0001_magenta_mentallo', Date.now()]
  );
  console.log('✓ Migration recorded');
} catch (e) {
  console.log('Migration record note:', e.message);
}

await conn.end();
console.log('Done!');
