require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

async function runMigrations(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) UNIQUE NOT NULL,
      executed_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  const migrationsDir = __dirname;
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const { rows } = await client.query('SELECT 1 FROM migrations WHERE filename = $1', [file]);
    if (rows.length > 0) {
      console.log(`  Skipping ${file} (already executed)`);
      continue;
    }
    console.log(`  Running ${file}...`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    await client.query(sql);
    await client.query('INSERT INTO migrations (filename) VALUES ($1)', [file]);
    console.log(`  ✓ ${file}`);
  }

  console.log('\nMigrations complete.');
}

module.exports = { runMigrations };

// Allow running directly: node migrate.js
if (require.main === module) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  pool.connect().then(async client => {
    try {
      await runMigrations(client);
    } catch (err) {
      console.error('Migration failed:', err);
      process.exit(1);
    } finally {
      client.release();
      await pool.end();
    }
  });
}
