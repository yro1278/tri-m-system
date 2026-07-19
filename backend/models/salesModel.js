const { pool } = require('../config/database');

const SalesModel = {
  async getTrendData(year) {
    const [rows] = await pool.query(
      `SELECT month_name as month, sales, revenue, profit
       FROM sales_trend
       WHERE year = ?
       ORDER BY month_number`,
      [year || new Date().getFullYear()]
    );
    return rows;
  },

  async getCategoryBreakdown() {
    const [rows] = await pool.query(
      `SELECT name, value, amount FROM category_breakdown ORDER BY value DESC`
    );
    return rows;
  },

  async getTopProducts(limit) {
    const [rows] = await pool.query(
      `SELECT p.rank_position as rank, p.name, p.sku, p.category,
              p.units_sold as units, p.revenue, p.margin, p.stock_level as stock, p.trend
       FROM top_products p
       ORDER BY p.rank_position
       LIMIT ?`,
      [limit || 10]
    );
    return rows;
  },

  async getTransactions(filters = {}) {
    let query = 'SELECT * FROM sales_transactions WHERE 1=1';
    const params = [];

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.customer) {
      query += ' AND customer_name LIKE ?';
      params.push(`%${filters.customer}%`);
    }
    if (filters.dateFrom) {
      query += ' AND transaction_date >= ?';
      params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
      query += ' AND transaction_date <= ?';
      params.push(filters.dateTo);
    }

    query += ' ORDER BY transaction_date DESC';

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

  async createTransaction(data) {
    const [result] = await pool.query(
      `INSERT INTO sales_transactions (customer_name, product_name, sku, category, quantity, unit_price, total_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.customer_name, data.product_name, data.sku, data.category, data.quantity, data.unit_price, data.total_amount, data.status || 'Completed']
    );
    return { id: result.insertId, ...data };
  },

  async getSummary() {
    const [rows] = await pool.query(
      `SELECT
        COUNT(*) as total_transactions,
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COALESCE(AVG(total_amount), 0) as avg_order_value
       FROM sales_transactions`
    );
    return rows[0];
  },
};

module.exports = SalesModel;
