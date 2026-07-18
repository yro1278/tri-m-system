const { pool } = require('../config/database');

const EvaluationModel = {
  async getSupplierMetrics() {
    const [rows] = await pool.query(
      `SELECT s.id, s.name, s.quality_score as quality, s.delivery_score as delivery,
              s.cost_score as cost, s.reliability_score as reliability, s.rating,
              s.annual_spend as spend, s.status
       FROM suppliers s ORDER BY s.rating DESC`
    );
    return rows;
  },

  async getSupplierHistory(supplierId) {
    const [rows] = await pool.query(
      `SELECT month_name, score FROM supplier_evaluation_history
       WHERE supplier_id = ?
       ORDER BY year DESC, month_number DESC
       LIMIT 12`,
      [supplierId]
    );
    return rows;
  },

  async addEvaluation(data) {
    const [result] = await pool.query(
      `INSERT INTO supplier_evaluation_history (supplier_id, month_name, month_number, year, score)
       VALUES (?, ?, ?, ?, ?)`,
      [data.supplier_id, data.month_name, data.month_number, data.year, data.score]
    );
    return { id: result.insertId, ...data };
  },

  async updateSupplierScores(supplierId, scores) {
    const updates = [];
    const values = [];
    if (scores.quality_score !== undefined) { updates.push('quality_score = ?'); values.push(scores.quality_score); }
    if (scores.delivery_score !== undefined) { updates.push('delivery_score = ?'); values.push(scores.delivery_score); }
    if (scores.cost_score !== undefined) { updates.push('cost_score = ?'); values.push(scores.cost_score); }
    if (scores.reliability_score !== undefined) { updates.push('reliability_score = ?'); values.push(scores.reliability_score); }
    if (scores.rating !== undefined) { updates.push('rating = ?'); values.push(scores.rating); }
    if (scores.status !== undefined) { updates.push('status = ?'); values.push(scores.status); }

    if (updates.length === 0) return null;
    values.push(supplierId);
    await pool.query(`UPDATE suppliers SET ${updates.join(', ')} WHERE id = ?`, values);

    const [rows] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [supplierId]);
    return rows[0];
  },
};

module.exports = EvaluationModel;
