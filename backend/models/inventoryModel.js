const { pool } = require('../config/database');

const InventoryModel = {
  async findAll(filters = {}) {
    let query = 'SELECT * FROM inventory_items WHERE 1=1';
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
    const [rows] = await pool.query('SELECT * FROM inventory_items WHERE id = ?', [id]);
    return rows[0];
  },

  async findBySku(sku) {
    const [rows] = await pool.query('SELECT * FROM inventory_items WHERE sku = ?', [sku]);
    return rows[0];
  },

  async create(data) {
    const status = this._calculateStatus(data.stock, data.min_stock);
    const [result] = await pool.query(
      `INSERT INTO inventory_items (sku, name, category, stock, min_stock, max_stock, value, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.sku, data.name, data.category, data.stock, data.min_stock, data.max_stock, data.value, status]
    );
    return { id: result.insertId, ...data, status };
  },

  async update(id, fields) {
    const allowed = ['name', 'category', 'stock', 'min_stock', 'max_stock', 'value'];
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
    await pool.query(`UPDATE inventory_items SET ${updates.join(', ')} WHERE id = ?`, values);

    // Recalculate status
    const item = await this.findById(id);
    if (item) {
      const newStatus = this._calculateStatus(item.stock, item.min_stock);
      if (newStatus !== item.status) {
        await pool.query('UPDATE inventory_items SET status = ? WHERE id = ?', [newStatus, id]);
        item.status = newStatus;
      }
    }
    return item;
  },

  async delete(id) {
    await pool.query('DELETE FROM inventory_items WHERE id = ?', [id]);
  },

  async getSummary() {
    const [rows] = await pool.query(
      `SELECT
        COUNT(*) as total_skus,
        SUM(CASE WHEN status = 'Healthy' THEN 1 ELSE 0 END) as healthy_count,
        SUM(CASE WHEN status IN ('Low', 'Critical') THEN 1 ELSE 0 END) as low_critical_count,
        COALESCE(SUM(value), 0) as total_value
       FROM inventory_items`
    );
    return rows[0];
  },

  async getLowStock() {
    const [rows] = await pool.query(
      'SELECT * FROM inventory_items WHERE status != ? ORDER BY stock ASC',
      ['Healthy']
    );
    return rows;
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM inventory_items');
    return rows[0].count;
  },

  _calculateStatus(stock, min) {
    if (stock <= min * 0.5) return 'Critical';
    if (stock <= min) return 'Low';
    return 'Healthy';
  },
};

module.exports = InventoryModel;
