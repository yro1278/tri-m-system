const { pool } = require('../config/database');

const SettingsModel = {
  async findAll() {
    const [rows] = await pool.query('SELECT * FROM settings ORDER BY category, key_name');
    return rows;
  },

  async findByCategory(category) {
    const [rows] = await pool.query('SELECT * FROM settings WHERE category = ?', [category]);
    return rows;
  },

  async get(key) {
    const [rows] = await pool.query('SELECT * FROM settings WHERE key_name = ?', [key]);
    return rows[0];
  },

  async set(key, value, category) {
    await pool.query(
      `INSERT INTO settings (key_name, value, category) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE value = VALUES(value)`,
      [key, value, category || 'general']
    );
    return this.get(key);
  },

  async bulkUpdate(settings) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const { key, value, category } of settings) {
        await conn.query(
          `INSERT INTO settings (key_name, value, category) VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE value = VALUES(value)`,
          [key, value, category || 'general']
        );
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async delete(key) {
    await pool.query('DELETE FROM settings WHERE key_name = ?', [key]);
  },
};

module.exports = SettingsModel;
