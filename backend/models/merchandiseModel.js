const { pool } = require('../config/database');

const MerchandiseModel = {
  async findAll(filters = {}) {
    let query = 'SELECT * FROM merchandise WHERE 1=1';
    const params = [];

    if (filters.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }
    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.search) {
      query += ' AND (name LIKE ? OR sku LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    query += ' ORDER BY created_at DESC';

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
    const [rows] = await pool.query('SELECT * FROM merchandise WHERE id = ?', [id]);
    return rows[0];
  },

  async create(data) {
    const [result] = await pool.query(
      `INSERT INTO merchandise (sku, name, description, category, price, cost, stock, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.sku, data.name, data.description || '', data.category, data.price, data.cost, data.stock || 0, data.status || 'Active']
    );
    return { id: result.insertId, ...data };
  },

  async update(id, fields) {
    const allowed = ['name', 'description', 'category', 'price', 'cost', 'stock', 'status'];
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
    await pool.query(`UPDATE merchandise SET ${updates.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async delete(id) {
    await pool.query('DELETE FROM merchandise WHERE id = ?', [id]);
  },

  async getSummary() {
    const [rows] = await pool.query(
      `SELECT
        COUNT(*) as total_items,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active_items,
        COALESCE(SUM(price * stock), 0) as total_value
       FROM merchandise`
    );
    return rows[0];
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM merchandise');
    return rows[0].count;
  },
};

module.exports = MerchandiseModel;
