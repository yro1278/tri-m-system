const { pool } = require('../config/database');

const ReservationModel = {
  async findAll(filters = {}) {
    let query = `
      SELECT r.*,
        (SELECT COUNT(*) FROM reservation_items ri WHERE ri.reservation_id = r.id) as item_count
      FROM reservations r
      WHERE 1=1`;
    const params = [];

    if (filters.status) {
      query += ' AND r.status = ?';
      params.push(filters.status);
    }
    if (filters.search) {
      query += ' AND (r.reservation_number LIKE ? OR r.customer_name LIKE ? OR r.customer_email LIKE ? OR r.customer_phone LIKE ?)';
      params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
    }
    if (filters.dateFrom) {
      query += ' AND r.reservation_date >= ?';
      params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
      query += ' AND r.reservation_date <= ?';
      params.push(filters.dateTo);
    }

    query += ' ORDER BY r.created_at DESC';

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
    const [rows] = await pool.query('SELECT * FROM reservations WHERE id = ?', [id]);
    return rows[0];
  },

  async getItems(reservationId) {
    const [rows] = await pool.query('SELECT * FROM reservation_items WHERE reservation_id = ?', [reservationId]);
    return rows;
  },

  async create(data) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Generate reservation number
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const [count] = await conn.query(
        "SELECT COUNT(*) as cnt FROM reservations WHERE DATE(created_at) = CURDATE()"
      );
      const reservationNumber = `RES-${dateStr}-${String(count[0].cnt + 1).padStart(4, '0')}`;

      // Insert reservation
      const [result] = await conn.query(
        `INSERT INTO reservations (reservation_number, customer_id, customer_name, customer_email, customer_phone, reservation_date, pickup_date, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
        [
          reservationNumber,
          data.customer_id || null,
          data.customer_name,
          data.customer_email || '',
          data.customer_phone || '',
          data.reservation_date,
          data.pickup_date || null,
          data.notes || '',
        ]
      );
      const reservationId = result.insertId;

      // Insert items
      for (const item of (data.items || [])) {
        await conn.query(
          `INSERT INTO reservation_items (reservation_id, sku, name, quantity, unit_price, total_price)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [reservationId, item.sku, item.name, item.quantity, item.unit_price, item.total_price]
        );
      }

      await conn.commit();
      return { id: reservationId, reservation_number: reservationNumber };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async updateStatus(id, status) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const reservation = await conn.query('SELECT * FROM reservations WHERE id = ?', [id]);
      if (!reservation[0][0]) throw new Error('Reservation not found');
      const oldStatus = reservation[0][0].status;

      await conn.query('UPDATE reservations SET status = ? WHERE id = ?', [status, id]);

      // Restore stock when cancelling
      if (status === 'Cancelled' && oldStatus !== 'Cancelled') {
        const [items] = await conn.query('SELECT * FROM reservation_items WHERE reservation_id = ?', [id]);
        for (const item of items) {
          await conn.query(
            'UPDATE inventory_items SET stock = stock + ? WHERE sku = ?',
            [item.quantity, item.sku]
          );
          await conn.query(
            'UPDATE merchandise SET stock = stock + ? WHERE sku = ?',
            [item.quantity, item.sku]
          );
        }
      }

      // Deduct stock when confirming
      if (status === 'Confirmed' && oldStatus === 'Pending') {
        const [items] = await conn.query('SELECT * FROM reservation_items WHERE reservation_id = ?', [id]);
        for (const item of items) {
          await conn.query(
            'UPDATE inventory_items SET stock = stock - ? WHERE sku = ?',
            [item.quantity, item.sku]
          );
        }
      }
      // Restore stock if going back from Confirmed
      if (status !== 'Confirmed' && oldStatus === 'Confirmed' && status !== 'Completed') {
        const [items] = await conn.query('SELECT * FROM reservation_items WHERE reservation_id = ?', [id]);
        for (const item of items) {
          await conn.query(
            'UPDATE inventory_items SET stock = stock + ? WHERE sku = ?',
            [item.quantity, item.sku]
          );
        }
      }

      await conn.commit();
      return { id, status };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async getReport(filters = {}) {
    let query = `
      SELECT DATE(r.created_at) as date,
             COUNT(*) as reservation_count,
             SUM(CASE WHEN r.status = 'Completed' THEN 1 ELSE 0 END) as completed_count,
             SUM(CASE WHEN r.status = 'Cancelled' THEN 1 ELSE 0 END) as cancelled_count,
             SUM(CASE WHEN r.status = 'Pending' THEN 1 ELSE 0 END) as pending_count
      FROM reservations r
      WHERE 1=1
    `;
    const params = [];

    if (filters.dateFrom) {
      query += ' AND DATE(r.created_at) >= ?';
      params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
      query += ' AND DATE(r.created_at) <= ?';
      params.push(filters.dateTo);
    }

    query += ' GROUP BY DATE(r.created_at) ORDER BY date DESC';

    const [rows] = await pool.query(query, params);
    return rows;
  },

  async getStatusReport() {
    const [rows] = await pool.query(
      `SELECT status, COUNT(*) as count
       FROM reservations
       GROUP BY status
       ORDER BY FIELD(status, 'Pending', 'Confirmed', 'Ready', 'Completed', 'Cancelled')`
    );
    return rows;
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM reservations');
    return rows[0].count;
  },
};

module.exports = ReservationModel;
