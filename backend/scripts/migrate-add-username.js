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
      ALTER TABLE users ADD COLUMN username VARCHAR(255) DEFAULT NULL AFTER name
    `);
    console.log('  ✓ Added username column to users table');
  } catch (err) {
    if (err.code === 'ER_DUP_FIELDNAME') {
      console.log('  ℹ username column already exists, skipping');
    } else {
      throw err;
    }
  }

  try {
    await conn.query(`
      UPDATE users SET username = SUBSTRING_INDEX(email, '@', 1) WHERE username IS NULL
    `);
    console.log('  ✓ Populated username from email for existing users');
  } catch (err) {
    console.warn('  ⚠ Could not populate usernames:', err.message);
  }

  console.log('\nMigration complete.');
  await conn.end();
}

migrate().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
