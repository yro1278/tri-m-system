const { pool } = require('../config/database');

const CustomerModel = {
  async findAll(filters = {}) {
    let query = 'SELECT * FROM customers WHERE 1=1';
    const params = [];

    if (filters.search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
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
    const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [id]);
    return rows[0];
  },

  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM customers WHERE email = ?', [email]);
    return rows[0];
  },

  async create(data) {
    const [result] = await pool.query(
      `INSERT INTO customers (name, email, phone, address)
       VALUES (?, ?, ?, ?)`,
      [data.name, data.email || '', data.phone || '', data.address || '']
    );
    return { id: result.insertId, ...data };
  },

  async update(id, fields) {
    const allowed = ['name', 'email', 'phone', 'address'];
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
    await pool.query(`UPDATE customers SET ${updates.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM customers');
    return rows[0].count;
  },
};

module.exports = CustomerModel;
