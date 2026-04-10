import mysql from 'mysql2/promise';

const url = process.env.DATABASE_URL;
if (!url) { console.error('No DATABASE_URL'); process.exit(1); }

const conn = await mysql.createConnection(url);

// TiDB-compatible SQL - TEXT columns cannot have DEFAULT values in TiDB
const statements = [
  `CREATE TABLE IF NOT EXISTS \`assignments\` (
    \`id\` varchar(64) NOT NULL,
    \`classId\` varchar(64) NOT NULL,
    \`title\` varchar(255) NOT NULL,
    \`description\` text,
    \`dueDate\` varchar(16) NOT NULL,
    \`submissions\` json NOT NULL,
    \`createdAt\` timestamp NOT NULL DEFAULT (now()),
    \`updatedAt\` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`assignments_id\` PRIMARY KEY(\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`notes\` (
    \`id\` varchar(64) NOT NULL,
    \`teacherId\` int NOT NULL,
    \`classId\` varchar(64) NOT NULL,
    \`title\` varchar(255) NOT NULL,
    \`content\` text,
    \`date\` varchar(16) NOT NULL,
    \`createdAt\` timestamp NOT NULL DEFAULT (now()),
    \`updatedAt\` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`notes_id\` PRIMARY KEY(\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`students\` (
    \`id\` varchar(64) NOT NULL,
    \`classId\` varchar(64) NOT NULL,
    \`name\` varchar(64) NOT NULL,
    \`number\` int NOT NULL,
    \`trafficLight\` enum('green','yellow','red','none') NOT NULL DEFAULT 'none',
    \`points\` int NOT NULL DEFAULT 0,
    \`scoreHistory\` json NOT NULL,
    \`notes\` text,
    \`createdAt\` timestamp NOT NULL DEFAULT (now()),
    \`updatedAt\` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`students_id\` PRIMARY KEY(\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`templates\` (
    \`id\` varchar(64) NOT NULL,
    \`teacherId\` int NOT NULL,
    \`name\` varchar(128) NOT NULL,
    \`description\` text,
    \`defaultDueDays\` int NOT NULL DEFAULT 3,
    \`createdAt\` timestamp NOT NULL DEFAULT (now()),
    CONSTRAINT \`templates_id\` PRIMARY KEY(\`id\`)
  )`,
  `CREATE TABLE IF NOT EXISTS \`topics\` (
    \`id\` varchar(64) NOT NULL,
    \`classId\` varchar(64) NOT NULL,
    \`title\` varchar(255) NOT NULL,
    \`description\` text,
    \`status\` enum('not_started','in_progress','completed') NOT NULL DEFAULT 'not_started',
    \`priority\` enum('high','medium','low') NOT NULL DEFAULT 'medium',
    \`targetDate\` varchar(16) NOT NULL DEFAULT '',
    \`createdAt\` timestamp NOT NULL DEFAULT (now()),
    \`updatedAt\` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT \`topics_id\` PRIMARY KEY(\`id\`)
  )`,
];

console.log(`Executing ${statements.length} statements...`);

for (let i = 0; i < statements.length; i++) {
  try {
    await conn.execute(statements[i]);
    console.log(`✓ Statement ${i + 1} OK`);
  } catch (err) {
    if (err.code === 'ER_TABLE_EXISTS_ERROR') {
      console.log(`⚠ Statement ${i + 1} - Table already exists`);
    } else {
      console.error(`✗ Statement ${i + 1} FAILED:`, err.message);
    }
  }
}

// Verify all tables
const [rows] = await conn.execute('SHOW TABLES');
console.log('\nAll tables:', rows.map(r => Object.values(r)[0]).join(', '));

await conn.end();
console.log('Done!');
