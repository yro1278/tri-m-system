const { pool } = require('../config/database');

const UserModel = {
  async findAll() {
    const [rows] = await pool.query(
      'SELECT id, name, username, email, phone, role, department, avatar_url, status, last_login, created_at FROM users ORDER BY created_at DESC'
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, name, username, email, phone, role, department, avatar_url, status, last_login, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  },

  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },

  async findByUsername(username) {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    return rows[0];
  },

  async create({ name, username, email, phone, password, role, department }) {
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, username, email, phone, password, role, department, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, username || null, email, phone || null, hashedPassword, role || 'Staff', department || 'General', 'Active']
    );
    return { id: result.insertId, name, username: username || null, email, phone: phone || null, role: role || 'Staff', department: department || 'General', status: 'Active' };
  },

  async update(id, fields) {
    const allowed = ['name', 'username', 'email', 'phone', 'role', 'department', 'status'];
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
    await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async updateAvatar(id, avatarUrl) {
    await pool.query('UPDATE users SET avatar_url = ? WHERE id = ?', [avatarUrl, id]);
    return this.findById(id);
  },

  async removeAvatar(id) {
    await pool.query('UPDATE users SET avatar_url = NULL WHERE id = ?', [id]);
    return this.findById(id);
  },

  async updatePassword(id, newPassword) {
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, id]);
  },

  async updateLastLogin(id) {
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [id]);
  },

  async delete(id) {
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM users');
    return rows[0].count;
  },

  async countByStatus() {
    const [rows] = await pool.query('SELECT status, COUNT(*) as count FROM users GROUP BY status');
    return rows;
  },
};

module.exports = UserModel;
