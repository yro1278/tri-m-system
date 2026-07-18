const { pool } = require('../config/database');

const PosModel = {
  async searchProducts(search) {
    const [rows] = await pool.query(
      `SELECT m.*, i.stock as available_stock
       FROM merchandise m
       LEFT JOIN inventory_items i ON m.sku = i.sku
       WHERE m.status = 'Active'
         AND (m.name LIKE ? OR m.sku LIKE ? OR m.barcode LIKE ?)
       ORDER BY m.name
       LIMIT 20`,
      [`%${search}%`, `%${search}%`, `%${search}%`]
    );
    return rows;
  },

  async getAllProducts() {
    const [rows] = await pool.query(
      `SELECT m.*, i.stock as available_stock
       FROM merchandise m
       LEFT JOIN inventory_items i ON m.sku = i.sku
       WHERE m.status = 'Active'
       ORDER BY m.name`
    );
    return rows;
  },

  async getProductBySku(sku) {
    const [rows] = await pool.query(
      `SELECT m.*, i.stock as available_stock
       FROM merchandise m
       LEFT JOIN inventory_items i ON m.sku = i.sku
       WHERE m.sku = ? AND m.status = 'Active'`,
      [sku]
    );
    return rows[0];
  },

  async getProductById(id) {
    const [rows] = await pool.query(
      `SELECT m.*, i.stock as available_stock
       FROM merchandise m
       LEFT JOIN inventory_items i ON m.sku = i.sku
       WHERE m.id = ?`,
      [id]
    );
    return rows[0];
  },

  async createSale(data) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Generate receipt number
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const [count] = await conn.query(
        "SELECT COUNT(*) as cnt FROM sales WHERE DATE(created_at) = CURDATE()"
      );
      const receiptNumber = `REC-${dateStr}-${String(count[0].cnt + 1).padStart(4, '0')}`;

      // Insert sale
      const [saleResult] = await conn.query(
        `INSERT INTO sales (receipt_number, customer_name, subtotal, discount, discount_type, tax, total, payment_method, amount_tendered, change_amount, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Completed')`,
        [
          receiptNumber,
          data.customer_name || 'Walk-in Customer',
          data.subtotal || 0,
          data.discount || 0,
          data.discount_type || 'percentage',
          data.tax || 0,
          data.total || 0,
          data.payment_method || 'Cash',
          data.amount_tendered || 0,
          data.change_amount || 0,
        ]
      );
      const saleId = saleResult.insertId;

      // Insert sale items and deduct inventory
      for (const item of (data.items || [])) {
        await conn.query(
          `INSERT INTO sales_items (sale_id, sku, name, quantity, unit_price, total_price)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [saleId, item.sku, item.name, item.quantity, item.unit_price, item.total_price]
        );

        // Deduct from inventory_items
        await conn.query(
          `UPDATE inventory_items SET stock = stock - ? WHERE sku = ?`,
          [item.quantity, item.sku]
        );

        // Deduct from merchandise stock
        await conn.query(
          `UPDATE merchandise SET stock = GREATEST(stock - ?, 0) WHERE sku = ?`,
          [item.quantity, item.sku]
        );

        // Update inventory_items status
        await conn.query(
          `UPDATE inventory_items SET status = CASE
            WHEN stock <= min_stock * 0.5 THEN 'Critical'
            WHEN stock <= min_stock THEN 'Low'
            ELSE 'Healthy'
           END
           WHERE sku = ?`,
          [item.sku]
        );
      }

      // Insert payment
      await conn.query(
        `INSERT INTO payments (sale_id, payment_method, amount, reference_number)
         VALUES (?, ?, ?, ?)`,
        [saleId, data.payment_method || 'Cash', data.total || 0, data.payment_reference || '']
      );

      await conn.commit();
      return { id: saleId, receipt_number: receiptNumber };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async getSales(filters = {}) {
    let query = `
      SELECT s.*,
        (SELECT COUNT(*) FROM sales_items si WHERE si.sale_id = s.id) as item_count
      FROM sales s
      WHERE 1=1`;
    const params = [];

    if (filters.dateFrom) {
      query += ' AND DATE(s.created_at) >= ?';
      params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
      query += ' AND DATE(s.created_at) <= ?';
      params.push(filters.dateTo);
    }
    if (filters.payment_method) {
      query += ' AND s.payment_method = ?';
      params.push(filters.payment_method);
    }
    if (filters.search) {
      query += ' AND (s.receipt_number LIKE ? OR s.customer_name LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    query += ' ORDER BY s.created_at DESC';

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

  async getSaleById(id) {
    const [sale] = await pool.query('SELECT * FROM sales WHERE id = ?', [id]);
    if (!sale[0]) return null;
    const [items] = await pool.query('SELECT * FROM sales_items WHERE sale_id = ?', [id]);
    const [payments] = await pool.query('SELECT * FROM payments WHERE sale_id = ?', [id]);
    return { ...sale[0], items, payments };
  },

  async getSalesReport(filters = {}) {
    let query = `
      SELECT DATE(s.created_at) as date,
             COUNT(*) as transaction_count,
             SUM(s.total) as total_revenue,
             SUM(s.discount) as total_discount,
             SUM(s.tax) as total_tax,
             SUM(si.quantity) as total_items
      FROM sales s
      JOIN sales_items si ON si.sale_id = s.id
      WHERE s.status = 'Completed'
    `;
    const params = [];

    if (filters.dateFrom) {
      query += ' AND DATE(s.created_at) >= ?';
      params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
      query += ' AND DATE(s.created_at) <= ?';
      params.push(filters.dateTo);
    }

    query += ' GROUP BY DATE(s.created_at) ORDER BY date DESC';

    const [rows] = await pool.query(query, params);
    return rows;
  },

  async getTopSellingProducts(filters = {}) {
    let query = `
      SELECT si.sku, si.name,
             SUM(si.quantity) as total_quantity,
             SUM(si.total_price) as total_revenue
      FROM sales_items si
      JOIN sales s ON s.id = si.sale_id
      WHERE s.status = 'Completed'
    `;
    const params = [];

    if (filters.dateFrom) {
      query += ' AND DATE(s.created_at) >= ?';
      params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
      query += ' AND DATE(s.created_at) <= ?';
      params.push(filters.dateTo);
    }

    query += ' GROUP BY si.sku, si.name ORDER BY total_quantity DESC LIMIT 20';

    const [rows] = await pool.query(query, params);
    return rows;
  },

  async getRevenueReport(filters = {}) {
    let query = `
      SELECT DATE(s.created_at) as date,
             s.payment_method,
             COUNT(*) as transaction_count,
             SUM(s.total) as revenue
      FROM sales s
      WHERE s.status = 'Completed'
    `;
    const params = [];

    if (filters.dateFrom) {
      query += ' AND DATE(s.created_at) >= ?';
      params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
      query += ' AND DATE(s.created_at) <= ?';
      params.push(filters.dateTo);
    }

    query += ' GROUP BY DATE(s.created_at), s.payment_method ORDER BY date DESC';

    const [rows] = await pool.query(query, params);
    return rows;
  },
};

module.exports = PosModel;
