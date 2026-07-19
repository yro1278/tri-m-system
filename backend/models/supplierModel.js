const { pool } = require('../config/database');

const SupplierModel = {
  async findAll(filters = {}) {
    let query = 'SELECT * FROM suppliers WHERE 1=1';
    const params = [];

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.search) {
      query += ' AND name LIKE ?';
      params.push(`%${filters.search}%`);
    }

    query += ' ORDER BY name';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(parseInt(filters.limit, 10));
    }
    if (filters.offset) {
      query += ' OFFSET ?';
      params.push(parseInt(filters.offset, 10));
    }

    const [rows] = await pool.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM suppliers WHERE id = ?', [id]);
    return rows[0];
  },

  async create(data) {
    const [result] = await pool.query(
      `INSERT INTO suppliers (name, contact_person, email, phone, category, quality_score, delivery_score,
         cost_score, reliability_score, rating, annual_spend, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.name, data.contact_person || '', data.email || '', data.phone || '',
       data.category || 'Mixed', data.quality_score || 80, data.delivery_score || 80,
       data.cost_score || 80, data.reliability_score || 80, data.rating || 4.0,
       data.annual_spend || 0, data.status || 'Good']
    );
    return { id: result.insertId, ...data };
  },

  async update(id, fields) {
    const allowed = ['name', 'contact_person', 'email', 'phone', 'category', 'quality_score',
      'delivery_score', 'cost_score', 'reliability_score', 'rating', 'annual_spend', 'status'];
    const updates = [];
    const values = [];
    for (const [key, val] of Object.entries(fields)) {
      if (allowed.includes(key) && val !== undefined) {
        updates.push(`${key} = ?`);
        values.push(val);
      }
    }
    if (updates.length === 0) return null;
    values.push(id);
    await pool.query(`UPDATE suppliers SET ${updates.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async delete(id) {
    await pool.query('DELETE FROM suppliers WHERE id = ?', [id]);
  },

  async getMetrics() {
    const [rows] = await pool.query(
      `SELECT name, quality_score as quality, delivery_score as delivery,
              cost_score as cost, reliability_score as reliability, rating,
              annual_spend as spend, status
       FROM suppliers ORDER BY rating DESC`
    );
    return rows;
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM suppliers');
    return rows[0].count;
  },

  async countByStatus() {
    const [rows] = await pool.query('SELECT status, COUNT(*) as count FROM suppliers GROUP BY status');
    return rows;
  },
};

module.exports = SupplierModel;
