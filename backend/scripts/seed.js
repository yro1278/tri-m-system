const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seed() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'merchandising_db',
  });

  console.log('Seeding database...\n');

  // ── USERS ──
  const defaultPassword = await bcrypt.hash('password123', 10);
  const users = [
    ['Sophie Laurent', 's.laurent@company.com', defaultPassword, 'Administrator', 'Management', 'Active'],
    ['Marcus Chen', 'm.chen@company.com', defaultPassword, 'Sales Manager', 'Sales', 'Active'],
    ['Ana Reyes', 'a.reyes@company.com', defaultPassword, 'Purchaser', 'Procurement', 'Active'],
    ['James Okonkwo', 'j.okonkwo@company.com', defaultPassword, 'Staff', 'Warehouse', 'Suspended'],
    ['Rina Matsuda', 'r.matsuda@company.com', defaultPassword, 'Analyst', 'BI & Analytics', 'Active'],
  ];
  const tyroneHash = await bcrypt.hash('123456', 10);
  const tyroneUser = ['Tyrone', 'tyrone@company.com', tyroneHash, 'Cashier', 'Sales', 'Active'];
  for (const u of users) {
    await conn.query(
      'INSERT IGNORE INTO users (name, email, password, role, department, status) VALUES (?, ?, ?, ?, ?, ?)',
      u
    );
  }
  await conn.query(
    'INSERT IGNORE INTO users (name, username, email, password, role, department, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [...tyroneUser.slice(0, 1), 'tyrone', ...tyroneUser.slice(1)]
  );
  console.log('  ✓ users (6 seeded, password: password123 / tyrone: 123456)');

  // ── SALES TREND ──
  const salesTrend = [
    [2026, 1, 'Jan', 284, 312, 68],
    [2026, 2, 'Feb', 318, 347, 79],
    [2026, 3, 'Mar', 295, 324, 72],
    [2026, 4, 'Apr', 342, 378, 88],
    [2026, 5, 'May', 381, 419, 96],
    [2026, 6, 'Jun', 364, 401, 91],
    [2026, 7, 'Jul', 428, 471, 112],
    [2026, 8, 'Aug', 459, 505, 124],
    [2026, 9, 'Sep', 402, 443, 103],
    [2026, 10, 'Oct', 487, 536, 131],
    [2026, 11, 'Nov', 531, 584, 147],
    [2026, 12, 'Dec', 574, 632, 162],
  ];
  for (const s of salesTrend) {
    await conn.query(
      'INSERT IGNORE INTO sales_trend (year, month_number, month_name, sales, revenue, profit) VALUES (?, ?, ?, ?, ?, ?)',
      s
    );
  }
  console.log('  ✓ sales_trend (12 months)');

  // ── CATEGORY BREAKDOWN ──
  const categories = [
    ['Electronics', 38, 1820000],
    ['Apparel', 24, 1152000],
    ['Groceries', 18, 864000],
    ['Furniture', 12, 576000],
    ['Others', 8, 384000],
  ];
  for (const c of categories) {
    await conn.query(
      'INSERT IGNORE INTO category_breakdown (name, value, amount) VALUES (?, ?, ?)', c
    );
  }
  console.log('  ✓ category_breakdown (5 categories)');

  // ── TOP PRODUCTS ──
  const topProducts = [
    [1, 'MacBook Pro 14″', 'ELEC-001', 'Electronics', 842, '$1,684,000', '22%', 142, 'up'],
    [2, 'Nike Air Max 270', 'APRL-021', 'Apparel', 1204, '$120,400', '48%', 380, 'up'],
    [3, 'Ergonomic Chair Pro', 'FURN-007', 'Furniture', 318, '$95,400', '35%', 64, 'stable'],
    [4, 'Premium Coffee Blend', 'GROC-112', 'Groceries', 2840, '$85,200', '62%', 1240, 'up'],
    [5, 'Dyson V15 Vacuum', 'TOOL-033', 'Tools', 196, '$117,600', '18%', 28, 'down'],
  ];
  for (const p of topProducts) {
    await conn.query(
      'INSERT IGNORE INTO top_products (rank_position, name, sku, category, units_sold, revenue, margin, stock_level, trend) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      p
    );
  }
  console.log('  ✓ top_products (5 products)');

  // ── INVENTORY ITEMS ──
  const inventory = [
    ['ELEC-001', 'MacBook Pro 14″', 'Electronics', 142, 50, 300, '$497,000', 'Healthy'],
    ['TOOL-033', 'Dyson V15 Vacuum', 'Tools', 28, 50, 200, '$16,800', 'Low'],
    ['APRL-088', 'Leather Handbag Pro', 'Apparel', 12, 30, 150, '$7,200', 'Critical'],
    ['ELEC-047', 'Wireless Earbuds X3', 'Electronics', 45, 60, 400, '$13,500', 'Low'],
    ['GROC-112', 'Premium Coffee Blend', 'Groceries', 1240, 200, 2000, '$37,200', 'Healthy'],
    ['FURN-019', 'Office Desk Stand', 'Furniture', 31, 40, 120, '$4,650', 'Low'],
  ];
  for (const i of inventory) {
    await conn.query(
      'INSERT IGNORE INTO inventory_items (sku, name, category, stock, min_stock, max_stock, value, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      i
    );
  }
  console.log('  ✓ inventory_items (6 items)');

  // ── POS MERCHANDISE PRODUCTS ──
  const posProducts = [
    ['SKU-1001', 'Coca-Cola 1.5L', 'Soft Drink', 'Beverages', 72.00, 55.00, 'coca-cola.jpg', 120, 'Active'],
    ['SKU-1002', 'Pepsi 1.5L', 'Soft Drink', 'Beverages', 70.00, 53.00, 'pepsi.jpg', 95, 'Active'],
    ['SKU-1003', 'Sprite 1.5L', 'Soft Drink', 'Beverages', 72.00, 55.00, 'sprite.jpg', 80, 'Active'],
    ['SKU-1004', 'Royal Orange 1.5L', 'Soft Drink', 'Beverages', 72.00, 55.00, 'royal.jpg', 90, 'Active'],
    ['SKU-1005', 'Mountain Dew 1.5L', 'Soft Drink', 'Beverages', 72.00, 55.00, 'mountaindew.jpg', 85, 'Active'],
    ['SKU-1006', 'Lucky Me Pancit Canton Original', 'Instant Noodles', 'Food', 18.00, 12.00, 'pancitcanton-original.jpg', 300, 'Active'],
    ['SKU-1007', 'Lucky Me Beef', 'Instant Noodles', 'Food', 18.00, 12.00, 'pancitcanton-beef.jpg', 250, 'Active'],
    ['SKU-1008', 'Lucky Me Kalamansi', 'Instant Noodles', 'Food', 18.00, 12.00, 'pancitcanton-kalamansi.jpg', 280, 'Active'],
    ['SKU-1009', 'Piattos Cheese', 'Potato Chips', 'Snacks', 25.00, 18.00, 'piattos.jpg', 180, 'Active'],
    ['SKU-1010', 'Nova Country Cheddar', 'Corn Snack', 'Snacks', 22.00, 15.00, 'nova.jpg', 170, 'Active'],
    ['SKU-1011', 'Oishi Prawn Crackers', 'Snack', 'Snacks', 15.00, 10.00, 'oishi.jpg', 210, 'Active'],
    ['SKU-1012', 'SkyFlakes', 'Crackers', 'Snacks', 10.00, 7.00, 'skyflakes.jpg', 350, 'Active'],
    ['SKU-1013', 'Oreo Vanilla', 'Cookies', 'Snacks', 15.00, 10.00, 'oreo.jpg', 260, 'Active'],
    ['SKU-1014', 'Gardenia Classic Bread', 'Bread', 'Bakery', 90.00, 72.00, 'gardenia.jpg', 60, 'Active'],
    ['SKU-1015', 'Bear Brand 33g', 'Milk', 'Dairy', 16.00, 11.00, 'bearbrand.jpg', 300, 'Active'],
    ['SKU-1016', 'Alaska Evaporated Milk', 'Milk', 'Dairy', 38.00, 30.00, 'alaska.jpg', 170, 'Active'],
    ['SKU-1017', 'Nescafe Classic 50g', 'Coffee', 'Coffee', 115.00, 95.00, 'nescafe.jpg', 80, 'Active'],
    ['SKU-1018', 'Great Taste White', 'Coffee', 'Coffee', 14.00, 10.00, 'greattaste.jpg', 260, 'Active'],
    ['SKU-1019', 'Colgate Toothpaste', 'Toothpaste', 'Personal Care', 89.00, 70.00, 'colgate.jpg', 110, 'Active'],
    ['SKU-1020', 'Closeup Red', 'Toothpaste', 'Personal Care', 85.00, 67.00, 'closeup.jpg', 100, 'Active'],
    ['SKU-1021', 'Safeguard White', 'Soap', 'Personal Care', 52.00, 40.00, 'safeguard.jpg', 190, 'Active'],
    ['SKU-1022', 'Palmolive Shampoo', 'Shampoo', 'Personal Care', 8.00, 5.50, 'palmolive.jpg', 450, 'Active'],
    ['SKU-1023', 'Head & Shoulders', 'Shampoo', 'Personal Care', 9.00, 6.50, 'headshoulders.jpg', 430, 'Active'],
    ['SKU-1024', 'Century Tuna', 'Canned Goods', 'Canned Goods', 38.00, 29.00, 'centurytuna.jpg', 140, 'Active'],
    ['SKU-1025', 'Argentina Corned Beef', 'Canned Goods', 'Canned Goods', 42.00, 33.00, 'argentina.jpg', 120, 'Active'],
    ['SKU-1026', '555 Sardines', 'Canned Goods', 'Canned Goods', 28.00, 20.00, '555sardines.jpg', 170, 'Active'],
    ['SKU-1027', 'Mega Sardines', 'Canned Goods', 'Canned Goods', 26.00, 19.00, 'megasardines.jpg', 180, 'Active'],
    ['SKU-1028', 'C2 Green Tea', 'Tea', 'Beverages', 25.00, 18.00, 'c2.jpg', 160, 'Active'],
    ['SKU-1029', 'Zesto Orange', 'Juice', 'Beverages', 12.00, 8.00, 'zesto.jpg', 250, 'Active'],
    ['SKU-1030', 'Minute Maid Orange', 'Juice', 'Beverages', 35.00, 27.00, 'minutemaid.jpg', 90, 'Active'],
  ];
  for (const p of posProducts) {
    const [sku, name, description, category, price, cost, image, stock, status] = p;
    await conn.query(
      'INSERT IGNORE INTO merchandise (sku, name, description, category, price, cost, image, stock, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [sku, name, description, category, price, cost, image, stock, status]
    );
    await conn.query(
      'INSERT IGNORE INTO inventory_items (sku, name, category, stock, min_stock, max_stock, value, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [sku, name, category, stock, Math.max(10, Math.floor(stock * 0.2)), Math.max(stock + 20, 200), `$${(price * stock).toFixed(2)}`, 'Healthy']
    );
  }
  console.log('  ✓ pos merchandise products (30 items)');

  // ── SUPPLIERS ──
  const suppliers = [
    ["TechSource Int'l", 'James Liu', 'james@techsource.com', '+1-555-0101', 'Electronics', 94, 91, 87, 96, 4.8, '$2.4M', 'Excellent'],
    ['GlobalTrade Co.', 'Maria Santos', 'maria@globaltrade.com', '+1-555-0102', 'Mixed', 78, 84, 92, 80, 3.9, '$980K', 'Good'],
    ['FastLogix Supply', 'Raj Patel', 'raj@fastlogix.com', '+1-555-0103', 'Mixed', 87, 97, 74, 89, 4.4, '$1.7M', 'Excellent'],
    ['PremiumCo Dist.', 'Anna Weber', 'anna@premiumco.com', '+1-555-0104', 'Mixed', 97, 93, 71, 98, 4.9, '$3.1M', 'Excellent'],
    ['EcoSupply Net.', 'David Kim', 'david@ecosupply.com', '+1-555-0105', 'Mixed', 83, 76, 89, 81, 4.0, '$620K', 'Review'],
  ];
  for (const s of suppliers) {
    await conn.query(
      'INSERT IGNORE INTO suppliers (name, contact_person, email, phone, category, quality_score, delivery_score, cost_score, reliability_score, rating, annual_spend, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      s
    );
  }
  console.log('  ✓ suppliers (5 suppliers)');

  // ── SUPPLIER EVALUATION HISTORY ──
  const evalHistory = [
    [1, 'Feb', 2, 2026, 80], [1, 'Mar', 3, 2026, 83], [1, 'Apr', 4, 2026, 85],
    [1, 'May', 5, 2026, 82], [1, 'Jun', 6, 2026, 87], [1, 'Jul', 7, 2026, 90],
    [2, 'Feb', 2, 2026, 75], [2, 'Mar', 3, 2026, 78], [2, 'Apr', 4, 2026, 80],
    [2, 'May', 5, 2026, 77], [2, 'Jun', 6, 2026, 82], [2, 'Jul', 7, 2026, 84],
  ];
  for (const e of evalHistory) {
    await conn.query(
      'INSERT IGNORE INTO supplier_evaluation_history (supplier_id, month_name, month_number, year, score) VALUES (?, ?, ?, ?, ?)',
      e
    );
  }
  console.log('  ✓ supplier_evaluation_history (12 records)');

  // ── PURCHASE ORDERS ──
  const pos = [
    ['PO-2026-0841', "TechSource Int'l", '2026-07-01', '2026-07-15', '$48,200', 12, 'Confirmed'],
    ['PO-2026-0842', 'FastLogix Supply', '2026-07-02', '2026-07-18', '$22,800', 8, 'In Transit'],
    ['PO-2026-0843', 'PremiumCo Dist.', '2026-07-03', '2026-07-20', '$91,500', 24, 'Pending'],
    ['PO-2026-0844', 'GlobalTrade Co.', '2026-07-05', '2026-07-25', '$15,400', 6, 'Pending'],
    ['PO-2026-0845', 'EcoSupply Net.', '2026-07-06', '2026-07-28', '$8,700', 18, 'Draft'],
  ];
  for (const po of pos) {
    await conn.query(
      'INSERT IGNORE INTO purchase_orders (order_id, supplier_name, order_date, expected_delivery, amount, items_count, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      po
    );
  }
  console.log('  ✓ purchase_orders (5 orders)');

  // ── REPORT TYPES ──
  const reportTypes = [
    ['Sales Report', 'Monthly & quarterly sales analysis with trends', 'ShoppingCart', '#5B21B6', '#EDE9FE'],
    ['Supplier Report', 'Vendor performance, ratings & evaluation', 'Truck', '#3B82F6', '#EFF6FF'],
    ['Inventory Report', 'Stock levels, turnover & valuation summary', 'Boxes', '#F59E0B', '#FFFBEB'],
    ['KPI Report', 'Key performance indicator summary dashboard', 'Activity', '#22C55E', '#F0FDF4'],
    ['BI Report', 'AI-driven forecasts & business intelligence', 'Brain', '#8B5CF6', '#F5F3FF'],
    ['Profit & Loss', 'P&L statement with category breakdowns', 'DollarSign', '#EF4444', '#FEF2F2'],
  ];
  for (const r of reportTypes) {
    await conn.query(
      'INSERT IGNORE INTO report_types (name, description, icon, color, bg) VALUES (?, ?, ?, ?, ?)', r
    );
  }
  console.log('  ✓ report_types (6 types)');

  // ── SCHEDULED REPORTS ──
  const scheduledReports = [
    ['Weekly Sales Summary', 'Every Monday · 08:00 UTC', 'team@company.com', 'PDF + Excel', '2026-07-14', 'Active'],
    ['Monthly KPI Dashboard', '1st of month · 07:00 UTC', 'management@company.com', 'PDF', '2026-08-01', 'Active'],
    ['Supplier Performance', 'Every Friday · 17:00 UTC', 'procurement@company.com', 'Excel', '2026-07-11', 'Active'],
    ['Low Stock Alert', 'Daily · 09:00 UTC', 'warehouse@company.com', 'Email', '2026-07-10', 'Active'],
  ];
  for (const s of scheduledReports) {
    await conn.query(
      'INSERT IGNORE INTO scheduled_reports (name, frequency, recipients, format, next_run, status) VALUES (?, ?, ?, ?, ?, ?)',
      s
    );
  }
  console.log('  ✓ scheduled_reports (4 reports)');

  // ── KPIs ──
  const kpis = [
    ['Sales Target Achievement', 94, 100, '%', '#5B21B6'],
    ['Gross Margin Rate', 42, 45, '%', '#22C55E'],
    ['Inventory Turnover', 7.2, 8.0, '×', '#F59E0B'],
    ['Supplier On-Time Rate', 88, 95, '%', '#3B82F6'],
    ['Order Fulfillment Rate', 97, 99, '%', '#8B5CF6'],
    ['Customer Satisfaction', 4.6, 5.0, '/5.0', '#EC4899'],
  ];
  for (const k of kpis) {
    await conn.query(
      'INSERT IGNORE INTO kpis (name, value, target, unit, color) VALUES (?, ?, ?, ?, ?)', k
    );
  }
  console.log('  ✓ kpis (6 KPIs)');

  // ── BI INSIGHTS ──
  const insights = [
    ['TrendingUp', '#22C55E', '#F0FDF4', 'Sales Forecast +18.4%', 'Q3 2026 revenue projected at $1.42M, driven by Electronics (+24%) and Apparel (+15%) category momentum based on 18-month trend analysis.', 87, 'Revenue'],
    ['AlertTriangle', '#F59E0B', '#FFFBEB', 'Inventory Stockout Risk', '6 SKUs in Electronics face 34% stockout probability within 14 days. Immediate reorder of ELEC-047 and TOOL-033 recommended.', 92, 'Inventory'],
    ['Star', '#5B21B6', '#EDE9FE', 'Top Product Opportunity', 'Wireless Earbuds X3 shows 3x demand spike. Increasing stock by 200 units projected to generate $42,000 in additional revenue this quarter.', 78, 'Merchandise'],
    ['ShieldCheck', '#3B82F6', '#EFF6FF', 'Supplier Risk Detected', 'GlobalTrade Co. shows -12% delivery performance decline over 90 days. Recommend qualifying alternative supplier within 30 days.', 84, 'Suppliers'],
    ['Target', '#EC4899', '#FDF2F8', 'Pricing Optimization', 'Premium Coffee Blend is price-inelastic. An 8% price increase maintains demand while adding $22,000 in quarterly gross margin.', 76, 'Pricing'],
    ['Zap', '#F97316', '#FFF7ED', 'Bundle Revenue Uplift', 'Electronics + Accessories bundle strategy predicts 27% conversion uplift, worth $128,000 in additional revenue next quarter.', 81, 'Strategy'],
  ];
  for (const i of insights) {
    await conn.query(
      'INSERT IGNORE INTO bi_insights (icon, color, bg, title, description, confidence, tag) VALUES (?, ?, ?, ?, ?, ?, ?)',
      i
    );
  }
  console.log('  ✓ bi_insights (6 insights)');

  // ── REVENUE FORECAST ──
  const forecast = [
    ["Jul '26", 471, 1], ["Aug '26", 505, 2], ["Sep '26", 443, 3],
    ["Oct '26", 536, 4], ["Nov '26", 584, 5], ["Dec '26", 632, 6],
    ["Jan '27", 598, 7], ["Feb '27", 631, 8], ["Mar '27", 618, 9],
    ["Apr '27", 672, 10], ["May '27", 714, 11], ["Jun '27", 698, 12],
  ];
  for (const f of forecast) {
    await conn.query(
      'INSERT IGNORE INTO revenue_forecast (month_label, forecast_value, sort_order) VALUES (?, ?, ?)', f
    );
  }
  console.log('  ✓ revenue_forecast (12 months)');

  // ── CLOUD STATS ──
  await conn.query(
    'INSERT IGNORE INTO cloud_stats (id, storage_used, storage_total, last_backup, sync_status, backup_retention) VALUES (1, ?, ?, ?, ?, ?)',
    ['142 / 500 GB', 500, '07:00 UTC · Jul 9', 'Online', '365 days']
  );
  console.log('  ✓ cloud_stats');

  // ── CLOUD BACKUPS ──
  const backups = [
    ['2026-07-09 07:00:00', 'Full Backup', '4.2 GB', '3m 18s', 'Success'],
    ['2026-07-08 19:00:00', 'Incremental', '0.8 GB', '42s', 'Success'],
    ['2026-07-08 07:00:00', 'Full Backup', '4.1 GB', '3m 04s', 'Success'],
    ['2026-07-07 19:00:00', 'Incremental', '1.1 GB', '58s', 'Success'],
    ['2026-07-07 07:00:00', 'Full Backup', '4.0 GB', '3m 22s', 'Success'],
  ];
  for (const b of backups) {
    await conn.query(
      'INSERT INTO cloud_backups (backup_time, backup_type, size, duration, status) VALUES (?, ?, ?, ?, ?)', b
    );
  }
  console.log('  ✓ cloud_backups (5 backups)');

  // ── AUDIT LOGS ──
  const logs = [
    ['AUD-1284', 'Sophie Laurent', 'Admin', 'Updated supplier evaluation score', 'Supplier Eval.', '192.168.1.24', 'Success'],
    ['AUD-1283', 'Marcus Chen', 'Manager', 'Generated Q2 Sales Report (PDF)', 'Reports', '192.168.1.31', 'Success'],
    ['AUD-1282', 'System', 'System', 'Automated cloud backup completed', 'Cloud Sync', '10.0.0.1', 'Success'],
    ['AUD-1281', 'Ana Reyes', 'Purchaser', 'Created Purchase Order PO-2026-0845', 'Purchase Orders', '192.168.1.42', 'Success'],
    ['AUD-1280', 'James Okonkwo', 'Staff', 'Attempted unauthorized record deletion', 'Inventory', '192.168.1.18', 'Failed'],
    ['AUD-1279', 'Sophie Laurent', 'Admin', 'Added new user: Ana Reyes', 'User Mgmt.', '192.168.1.24', 'Success'],
  ];
  for (const l of logs) {
    await conn.query(
      'INSERT INTO audit_logs (log_id, user_name, role, action, module, ip_address, result) VALUES (?, ?, ?, ?, ?, ?, ?)',
      l
    );
  }
  console.log('  ✓ audit_logs (6 logs)');

  // ── SETTINGS ──
  const settings = [
    ['company_name', 'MerchandisingMS', 'general'],
    ['app_version', 'v2.1', 'general'],
    ['edition', 'SME Edition', 'general'],
    ['currency', 'USD', 'display'],
    ['timezone', 'UTC', 'display'],
    ['date_format', 'MMM DD, YYYY', 'display'],
    ['email_notifications', 'true', 'notifications'],
    ['low_stock_alerts', 'true', 'notifications'],
    ['cloud_sync_enabled', 'true', 'cloud'],
    ['backup_frequency', 'daily', 'cloud'],
    ['backup_retention_days', '365', 'cloud'],
    ['auto_backup_time', '07:00', 'cloud'],
    ['session_timeout', '24', 'security'],
    ['two_factor_auth', 'false', 'security'],
    ['password_min_length', '8', 'security'],
  ];
  for (const s of settings) {
    await conn.query(
      'INSERT IGNORE INTO settings (key_name, value, category) VALUES (?, ?, ?)', s
    );
  }
  console.log('  ✓ settings (15 settings)');

  console.log('\n✓ Database seeded successfully!\n');
  console.log('  Default login credentials:');
  console.log('  Admin: s.laurent@company.com / password123');
  console.log('  User:  tyrone@company.com / 123456\n');

  await conn.end();
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error seeding database:', err);
    process.exit(1);
  });
