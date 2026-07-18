const { pool } = require('../config/database');

const PurchaseOrderModel = {
  async findAll(filters = {}) {
    let query = 'SELECT * FROM purchase_orders WHERE 1=1';
    const params = [];

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.supplier) {
      query += ' AND supplier_name LIKE ?';
      params.push(`%${filters.supplier}%`);
    }
    if (filters.search) {
      query += ' AND (order_id LIKE ? OR supplier_name LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    query += ' ORDER BY order_date DESC';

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
    const [rows] = await pool.query('SELECT * FROM purchase_orders WHERE id = ?', [id]);
    return rows[0];
  },

  async findByOrderId(orderId) {
    const [rows] = await pool.query('SELECT * FROM purchase_orders WHERE order_id = ?', [orderId]);
    return rows[0];
  },

  async create(data) {
    const [result] = await pool.query(
      `INSERT INTO purchase_orders (order_id, supplier_name, order_date, expected_delivery, amount, items_count, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.order_id, data.supplier_name, data.order_date, data.expected_delivery,
       data.amount, data.items_count || 0, data.status || 'Draft']
    );
    return { id: result.insertId, ...data };
  },

  async update(id, fields) {
    const allowed = ['supplier_name', 'expected_delivery', 'amount', 'items_count', 'status'];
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
    await pool.query(`UPDATE purchase_orders SET ${updates.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async delete(id) {
    await pool.query('DELETE FROM purchase_orders WHERE id = ?', [id]);
  },

  async getSummary() {
    const [rows] = await pool.query(
      `SELECT
        COUNT(*) as open_orders,
        SUM(CASE WHEN status = 'In Transit' THEN 1 ELSE 0 END) as in_transit,
        SUM(CASE WHEN status = 'Confirmed' THEN 1 ELSE 0 END) as confirmed,
        SUM(CASE WHEN status = 'Overdue' THEN 1 ELSE 0 END) as overdue,
        COALESCE(SUM(amount), 0) as total_value
       FROM purchase_orders`
    );
    return rows[0];
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM purchase_orders');
    return rows[0].count;
  },
};

module.exports = PurchaseOrderModel;
