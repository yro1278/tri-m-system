const { pool } = require('../config/database');

const NOTIFICATION_ICONS = {
  new_order: { icon: 'Truck', color: '#3B82F6', bg: '#EFF6FF', related_page: 'purchase-orders' },
  order_completed: { icon: 'CheckCircle', color: '#22C55E', bg: '#F0FDF4', related_page: 'purchase-orders' },
  low_stock: { icon: 'AlertTriangle', color: '#F59E0B', bg: '#FFFBEB', related_page: 'inventory' },
  out_of_stock: { icon: 'AlertTriangle', color: '#EF4444', bg: '#FEF2F2', related_page: 'inventory' },
  product_added: { icon: 'Package', color: '#22C55E', bg: '#F0FDF4', related_page: 'merchandise' },
  product_updated: { icon: 'Package', color: '#3B82F6', bg: '#EFF6FF', related_page: 'merchandise' },
  user_registered: { icon: 'UserPlus', color: '#3B82F6', bg: '#EFF6FF', related_page: 'users' },
  admin_login: { icon: 'ShieldCheck', color: '#5B21B6', bg: '#EDE9FE', related_page: 'audit' },
  supplier_update: { icon: 'Star', color: '#F59E0B', bg: '#FFFBEB', related_page: 'suppliers' },
  report_generated: { icon: 'FileText', color: '#5B21B6', bg: '#EDE9FE', related_page: 'reports' },
  pdf_export: { icon: 'FileText', color: '#EF4444', bg: '#FEF2F2', related_page: 'reports' },
  excel_export: { icon: 'Download', color: '#22C55E', bg: '#F0FDF4', related_page: 'reports' },
  ai_insights: { icon: 'Brain', color: '#5B21B6', bg: '#EDE9FE', related_page: 'bi' },
  ai_restock: { icon: 'Brain', color: '#F59E0B', bg: '#FFFBEB', related_page: 'inventory' },
};

const NotificationsModel = {
  async findAll(userId = null, limit = 50) {
    let query = 'SELECT * FROM notifications';
    const params = [];
    if (userId) {
      query += ' WHERE (user_id = ? OR user_id IS NULL)';
      params.push(userId);
    }
    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(limit);
    const [rows] = await pool.query(query, params);
    return rows;
  },

  async countUnread(userId = null) {
    let query = 'SELECT COUNT(*) as count FROM notifications WHERE is_read = 0';
    const params = [];
    if (userId) {
      query += ' AND (user_id = ? OR user_id IS NULL)';
      params.push(userId);
    }
    const [rows] = await pool.query(query, params);
    return rows[0].count;
  },

  async create(data) {
    const defaults = NOTIFICATION_ICONS[data.type] || { icon: 'Bell', color: '#5B21B6', bg: '#EDE9FE', related_page: 'dashboard' };
    const [result] = await pool.query(
      `INSERT INTO notifications (user_id, type, title, description, icon, color, bg, related_page)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.user_id || null,
        data.type,
        data.title,
        data.description || '',
        data.icon || defaults.icon,
        data.color || defaults.color,
        data.bg || defaults.bg,
        data.related_page || defaults.related_page,
      ]
    );
    return { id: result.insertId, ...data };
  },

  async markAsRead(id) {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
  },

  async markAllAsRead(userId = null) {
    if (userId) {
      await pool.query('UPDATE notifications SET is_read = 1 WHERE (user_id = ? OR user_id IS NULL) AND is_read = 0', [userId]);
    } else {
      await pool.query('UPDATE notifications SET is_read = 1 WHERE is_read = 0');
    }
  },

  async clearAll(userId = null) {
    if (userId) {
      await pool.query('DELETE FROM notifications WHERE user_id = ? OR user_id IS NULL', [userId]);
    } else {
      await pool.query('DELETE FROM notifications');
    }
  },

  async deleteById(id) {
    await pool.query('DELETE FROM notifications WHERE id = ?', [id]);
  },

  async findSince(userId = null, sinceId = 0) {
    let query = 'SELECT * FROM notifications WHERE id > ?';
    const params = [sinceId];
    if (userId) {
      query += ' AND (user_id = ? OR user_id IS NULL)';
      params.push(userId);
    }
    query += ' ORDER BY created_at DESC LIMIT 20';
    const [rows] = await pool.query(query, params);
    return rows;
  },
};

module.exports = NotificationsModel;
