const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'merchandising_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log('✓ MySQL connected successfully');
    conn.release();
    return true;
  } catch (err) {
    console.error('✗ MySQL connection failed:', err.message);
    console.warn('⚠️ Continuing without a database connection. Login will use fallback auth if needed.');
    return false;
  }
}

module.exports = { pool, testConnection };
