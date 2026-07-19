const { pool } = require('../config/database');

async function migrate() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT DEFAULT NULL,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        icon VARCHAR(50) DEFAULT 'Bell',
        color VARCHAR(20) DEFAULT '#5B21B6',
        bg VARCHAR(20) DEFAULT '#EDE9FE',
        related_page VARCHAR(50) DEFAULT 'dashboard',
        is_read TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id),
        INDEX idx_is_read (is_read),
        INDEX idx_created_at (created_at),
        INDEX idx_type (type)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [existing] = await conn.query('SELECT COUNT(*) as cnt FROM notifications');
    if (existing[0].cnt === 0) {
      const seedNotifications = [
        { user_id: null, type: 'low_stock', title: 'Low Stock Alert', description: 'Dyson V15 Vacuum is running low — only 3 units remaining', icon: 'AlertTriangle', color: '#F59E0B', bg: '#FFFBEB', related_page: 'inventory' },
        { user_id: null, type: 'order_completed', title: 'Order Completed', description: 'PO-2026-0842 has been delivered and confirmed', icon: 'CheckCircle', color: '#22C55E', bg: '#F0FDF4', related_page: 'purchase-orders' },
        { user_id: null, type: 'new_order', title: 'New Purchase Order', description: 'PO-2026-0847 created for GlobalTrade Inc. — $12,400', icon: 'Truck', color: '#3B82F6', bg: '#EFF6FF', related_page: 'purchase-orders' },
        { user_id: null, type: 'ai_insights', title: 'AI Insight', description: 'Revenue opportunity detected — upsell electronics in Q4', icon: 'Brain', color: '#5B21B6', bg: '#EDE9FE', related_page: 'bi' },
        { user_id: null, type: 'product_added', title: 'Product Added', description: 'New product "Samsung Galaxy S25" added to catalog', icon: 'Package', color: '#22C55E', bg: '#F0FDF4', related_page: 'merchandise' },
        { user_id: null, type: 'report_generated', title: 'Report Generated', description: 'Monthly Sales Report for July 2026 is ready', icon: 'FileText', color: '#5B21B6', bg: '#EDE9FE', related_page: 'reports' },
        { user_id: null, type: 'user_registered', title: 'New User', description: 'James Wilson has registered as a Staff member', icon: 'UserPlus', color: '#3B82F6', bg: '#EFF6FF', related_page: 'users' },
        { user_id: null, type: 'supplier_update', title: 'Supplier Update', description: 'TechSource Inc. rating upgraded to 4.8 stars', icon: 'Star', color: '#F59E0B', bg: '#FFFBEB', related_page: 'suppliers' },
      ];

      for (const n of seedNotifications) {
        await conn.query(
          'INSERT INTO notifications (user_id, type, title, description, icon, color, bg, related_page) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [n.user_id, n.type, n.title, n.description, n.icon, n.color, n.bg, n.related_page]
        );
      }
      console.log(`✓ Seeded ${seedNotifications.length} notifications`);
    } else {
      console.log(`✓ Notifications table already has ${existing[0].cnt} records, skipping seed`);
    }

    console.log('✓ Notifications migration complete');
  } catch (err) {
    console.error('✗ Notifications migration failed:', err.message);
    throw err;
  } finally {
    conn.release();
  }
}

if (require.main === module) {
  migrate().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = migrate;
