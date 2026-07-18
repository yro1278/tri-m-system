const { pool } = require('../config/database');

const KpiModel = {
  async findAll() {
    const [rows] = await pool.query('SELECT * FROM kpis ORDER BY name');
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM kpis WHERE id = ?', [id]);
    return rows[0];
  },

  async update(id, value) {
    await pool.query('UPDATE kpis SET value = ?, updated_at = NOW() WHERE id = ?', [value, id]);
    return this.findById(id);
  },

  async getSalesTrendLast6() {
    const [rows] = await pool.query(
      `SELECT month_name as month, sales, revenue, profit
       FROM sales_trend
       WHERE year = ?
       ORDER BY month_number DESC
       LIMIT 6`,
      [new Date().getFullYear()]
    );
    return rows.reverse();
  },
};

module.exports = KpiModel;
