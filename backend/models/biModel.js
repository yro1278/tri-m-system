const { pool } = require('../config/database');

const BiModel = {
  async getForecast() {
    const [actual] = await pool.query(
      `SELECT month_name as month, revenue as actual
       FROM sales_trend WHERE year = ?
       ORDER BY month_number`,
      [new Date().getFullYear()]
    );

    const [forecast] = await pool.query(
      `SELECT month_label as month, forecast_value as forecast
       FROM revenue_forecast ORDER BY sort_order`
    );

    return { actual, forecast };
  },

  async getInsights() {
    const [rows] = await pool.query('SELECT * FROM bi_insights ORDER BY confidence DESC');
    return rows;
  },

  async getInsightById(id) {
    const [rows] = await pool.query('SELECT * FROM bi_insights WHERE id = ?', [id]);
    return rows[0];
  },

  async createInsight(data) {
    const [result] = await pool.query(
      `INSERT INTO bi_insights (icon, color, bg, title, description, confidence, tag)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.icon, data.color, data.bg, data.title, data.description, data.confidence, data.tag]
    );
    return { id: result.insertId, ...data };
  },

  async deleteInsight(id) {
    await pool.query('DELETE FROM bi_insights WHERE id = ?', [id]);
  },
};

module.exports = BiModel;
