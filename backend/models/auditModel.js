const { pool } = require('../config/database');

const AuditModel = {
  async findAll(filters = {}) {
    let query = 'SELECT * FROM audit_logs WHERE 1=1';
    const params = [];

    if (filters.user) {
      query += ' AND user_name LIKE ?';
      params.push(`%${filters.user}%`);
    }
    if (filters.module) {
      query += ' AND module = ?';
      params.push(filters.module);
    }
    if (filters.result) {
      query += ' AND result = ?';
      params.push(filters.result);
    }
    if (filters.search) {
      query += ' AND (user_name LIKE ? OR action LIKE ? OR module LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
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

  async create(data) {
    const [result] = await pool.query(
      `INSERT INTO audit_logs (log_id, user_name, role, action, module, ip_address, result)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [data.log_id, data.user_name, data.role, data.action, data.module, data.ip_address, data.result || 'Success']
    );
    return { id: result.insertId, ...data };
  },

  async count(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM audit_logs WHERE 1=1';
    const params = [];
    if (filters.result) {
      query += ' AND result = ?';
      params.push(filters.result);
    }
    const [rows] = await pool.query(query, params);
    return rows[0].count;
  },
};

module.exports = AuditModel;
