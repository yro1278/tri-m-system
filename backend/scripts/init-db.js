const mysql = require('mysql2/promise');
require('dotenv').config();

async function initDatabase() {
  // Connect without selecting a database first
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  console.log('Connected to MySQL. Creating database and tables...\n');

  const DB_NAME = process.env.DB_NAME || 'merchandising_db';

  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${DB_NAME}\``);

  // ── USERS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      username VARCHAR(255) DEFAULT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(100) NOT NULL DEFAULT 'Staff',
      department VARCHAR(100) DEFAULT 'General',
      avatar_url VARCHAR(500) DEFAULT NULL,
      status ENUM('Active', 'Suspended') DEFAULT 'Active',
      last_login DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ users');

  // ── SALES TREND ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS sales_trend (
      id INT AUTO_INCREMENT PRIMARY KEY,
      year INT NOT NULL,
      month_number INT NOT NULL,
      month_name VARCHAR(10) NOT NULL,
      sales INT NOT NULL DEFAULT 0,
      revenue INT NOT NULL DEFAULT 0,
      profit INT NOT NULL DEFAULT 0,
      UNIQUE KEY unique_year_month (year, month_number)
    )
  `);
  console.log('  ✓ sales_trend');

  // ── CATEGORY BREAKDOWN ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS category_breakdown (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      value INT NOT NULL DEFAULT 0,
      amount BIGINT NOT NULL DEFAULT 0,
      UNIQUE KEY unique_name (name)
    )
  `);
  console.log('  ✓ category_breakdown');

  // ── TOP PRODUCTS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS top_products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      rank_position INT NOT NULL,
      name VARCHAR(255) NOT NULL,
      sku VARCHAR(50) NOT NULL,
      category VARCHAR(100),
      units_sold INT DEFAULT 0,
      revenue VARCHAR(50),
      margin VARCHAR(20),
      stock_level INT DEFAULT 0,
      trend ENUM('up', 'down', 'stable') DEFAULT 'stable'
    )
  `);
  console.log('  ✓ top_products');

  // ── SALES TRANSACTIONS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS sales_transactions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customer_name VARCHAR(255),
      product_name VARCHAR(255) NOT NULL,
      sku VARCHAR(50),
      category VARCHAR(100),
      quantity INT DEFAULT 1,
      unit_price DECIMAL(12,2) DEFAULT 0,
      total_amount DECIMAL(12,2) DEFAULT 0,
      status ENUM('Completed', 'Pending', 'Cancelled') DEFAULT 'Completed',
      transaction_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ sales_transactions');

  // ── INVENTORY ITEMS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS inventory_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sku VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(100),
      stock INT NOT NULL DEFAULT 0,
      min_stock INT NOT NULL DEFAULT 0,
      max_stock INT NOT NULL DEFAULT 0,
      value VARCHAR(50),
      status ENUM('Healthy', 'Low', 'Critical') DEFAULT 'Healthy',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ inventory_items');

  // ── MERCHANDISE ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS merchandise (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sku VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      category VARCHAR(100),
      price DECIMAL(12,2) DEFAULT 0,
      cost DECIMAL(12,2) DEFAULT 0,
      barcode VARCHAR(100) DEFAULT '',
      stock INT DEFAULT 0,
      image VARCHAR(500) DEFAULT '',
      status ENUM('Active', 'Inactive', 'Discontinued') DEFAULT 'Active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ merchandise');

  // ── SUPPLIERS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS suppliers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      contact_person VARCHAR(255) DEFAULT '',
      email VARCHAR(255) DEFAULT '',
      phone VARCHAR(50) DEFAULT '',
      category VARCHAR(100) DEFAULT 'Mixed',
      quality_score INT DEFAULT 80,
      delivery_score INT DEFAULT 80,
      cost_score INT DEFAULT 80,
      reliability_score INT DEFAULT 80,
      rating DECIMAL(3,1) DEFAULT 4.0,
      annual_spend VARCHAR(50) DEFAULT '0',
      status ENUM('Excellent', 'Good', 'Review', 'Suspended') DEFAULT 'Good',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ suppliers');

  // ── SUPPLIER EVALUATION HISTORY ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS supplier_evaluation_history (
      id INT AUTO_INCREMENT PRIMARY KEY,
      supplier_id INT NOT NULL,
      month_name VARCHAR(10) NOT NULL,
      month_number INT NOT NULL,
      year INT NOT NULL,
      score INT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
    )
  `);
  console.log('  ✓ supplier_evaluation_history');

  // ── PURCHASE ORDERS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS purchase_orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id VARCHAR(50) NOT NULL UNIQUE,
      supplier_name VARCHAR(255) NOT NULL,
      order_date DATE,
      expected_delivery DATE,
      amount VARCHAR(50),
      items_count INT DEFAULT 0,
      status ENUM('Draft', 'Pending', 'Confirmed', 'In Transit', 'Delivered', 'Cancelled', 'Overdue') DEFAULT 'Draft',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ purchase_orders');

  // ── REPORT TYPES ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS report_types (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      icon VARCHAR(100),
      color VARCHAR(50),
      bg VARCHAR(50),
      UNIQUE KEY unique_name (name)
    )
  `);
  console.log('  ✓ report_types');

  // ── SCHEDULED REPORTS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS scheduled_reports (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      frequency VARCHAR(255),
      recipients VARCHAR(500),
      format VARCHAR(50),
      next_run DATE,
      status ENUM('Active', 'Paused', 'Disabled') DEFAULT 'Active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ scheduled_reports');

  // ── KPIs ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS kpis (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      value DECIMAL(10,1) NOT NULL DEFAULT 0,
      target DECIMAL(10,1) NOT NULL DEFAULT 0,
      unit VARCHAR(20) DEFAULT '',
      color VARCHAR(50),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ kpis');

  // ── BI INSIGHTS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS bi_insights (
      id INT AUTO_INCREMENT PRIMARY KEY,
      icon VARCHAR(100),
      color VARCHAR(50),
      bg VARCHAR(50),
      title VARCHAR(255) NOT NULL,
      description TEXT,
      confidence INT DEFAULT 0,
      tag VARCHAR(100),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ bi_insights');

  // ── REVENUE FORECAST ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS revenue_forecast (
      id INT AUTO_INCREMENT PRIMARY KEY,
      month_label VARCHAR(50) NOT NULL,
      forecast_value INT,
      sort_order INT DEFAULT 0
    )
  `);
  console.log('  ✓ revenue_forecast');

  // ── CLOUD STATS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS cloud_stats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      storage_used VARCHAR(50) DEFAULT '142 / 500 GB',
      storage_total INT DEFAULT 500,
      last_backup VARCHAR(100) DEFAULT '07:00 UTC · Jul 9',
      sync_status VARCHAR(50) DEFAULT 'Online',
      backup_retention VARCHAR(50) DEFAULT '365 days'
    )
  `);
  console.log('  ✓ cloud_stats');

  // ── CLOUD BACKUPS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS cloud_backups (
      id INT AUTO_INCREMENT PRIMARY KEY,
      backup_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      backup_type VARCHAR(100),
      size VARCHAR(50),
      duration VARCHAR(50),
      status ENUM('Success', 'Failed', 'In Progress') DEFAULT 'Success'
    )
  `);
  console.log('  ✓ cloud_backups');

  // ── AUDIT LOGS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      log_id VARCHAR(50) NOT NULL,
      user_name VARCHAR(255) NOT NULL,
      role VARCHAR(100),
      action TEXT,
      module VARCHAR(100),
      ip_address VARCHAR(50),
      result ENUM('Success', 'Failed') DEFAULT 'Success',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ audit_logs');

  // ── SETTINGS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      key_name VARCHAR(255) NOT NULL UNIQUE,
      value TEXT,
      category VARCHAR(100) DEFAULT 'general',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ settings');

  // ── CUSTOMERS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) DEFAULT '',
      phone VARCHAR(50) DEFAULT '',
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ customers');

  // ── SALES ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS sales (
      id INT AUTO_INCREMENT PRIMARY KEY,
      receipt_number VARCHAR(50) NOT NULL UNIQUE,
      customer_name VARCHAR(255) DEFAULT 'Walk-in Customer',
      subtotal DECIMAL(12,2) DEFAULT 0,
      discount DECIMAL(12,2) DEFAULT 0,
      discount_type VARCHAR(20) DEFAULT 'percentage',
      tax DECIMAL(12,2) DEFAULT 0,
      total DECIMAL(12,2) DEFAULT 0,
      payment_method ENUM('Cash', 'GCash', 'Card') DEFAULT 'Cash',
      amount_tendered DECIMAL(12,2) DEFAULT 0,
      change_amount DECIMAL(12,2) DEFAULT 0,
      status ENUM('Completed', 'Voided') DEFAULT 'Completed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log('  ✓ sales');

  // ── SALES ITEMS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS sales_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sale_id INT NOT NULL,
      sku VARCHAR(50) NOT NULL,
      name VARCHAR(255) NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      unit_price DECIMAL(12,2) NOT NULL DEFAULT 0,
      total_price DECIMAL(12,2) NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
    )
  `);
  console.log('  ✓ sales_items');

  // ── PAYMENTS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sale_id INT NOT NULL,
      payment_method ENUM('Cash', 'GCash', 'Card') NOT NULL,
      amount DECIMAL(12,2) NOT NULL DEFAULT 0,
      reference_number VARCHAR(100) DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE
    )
  `);
  console.log('  ✓ payments');

  // ── RESERVATIONS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS reservations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      reservation_number VARCHAR(50) NOT NULL UNIQUE,
      customer_id INT,
      customer_name VARCHAR(255) NOT NULL,
      customer_email VARCHAR(255) DEFAULT '',
      customer_phone VARCHAR(50) DEFAULT '',
      reservation_date DATE NOT NULL,
      pickup_date DATE,
      notes TEXT,
      status ENUM('Pending', 'Confirmed', 'Ready', 'Completed', 'Cancelled') DEFAULT 'Pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
    )
  `);
  console.log('  ✓ reservations');

  // ── RESERVATION ITEMS ──
  await conn.query(`
    CREATE TABLE IF NOT EXISTS reservation_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      reservation_id INT NOT NULL,
      sku VARCHAR(50) NOT NULL,
      name VARCHAR(255) NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      unit_price DECIMAL(12,2) NOT NULL DEFAULT 0,
      total_price DECIMAL(12,2) NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
    )
  `);
  console.log('  ✓ reservation_items');

  console.log('\n✓ All tables created successfully!\n');
  await conn.end();
}

initDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error initializing database:', err);
    process.exit(1);
  });
