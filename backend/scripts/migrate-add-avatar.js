const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'merchandising_db',
  });

  console.log('Connected. Running migration...\n');

  try {
    await conn.query(`
      ALTER TABLE users ADD COLUMN avatar_url VARCHAR(500) DEFAULT NULL AFTER department
    `);
    console.log('  ✓ Added avatar_url column to users table');
  } catch (err) {
    if (err.code === 'ER_DUP_FIELDNAME') {
      console.log('  ℹ avatar_url column already exists, skipping');
    } else {
      throw err;
    }
  }

  console.log('\nMigration complete.');
  await conn.end();
}

migrate().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
