const { pool } = require('../config/database');

const ReportsModel = {
  async getReportTypes() {
    const [rows] = await pool.query('SELECT * FROM report_types ORDER BY name');
    return rows;
  },

  async getScheduledReports() {
    const [rows] = await pool.query('SELECT * FROM scheduled_reports ORDER BY next_run');
    return rows;
  },

  async createScheduledReport(data) {
    const [result] = await pool.query(
      `INSERT INTO scheduled_reports (name, frequency, recipients, format, next_run, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.name, data.frequency, data.recipients, data.format, data.next_run, data.status || 'Active']
    );
    return { id: result.insertId, ...data };
  },

  async updateScheduledReport(id, fields) {
    const allowed = ['name', 'frequency', 'recipients', 'format', 'next_run', 'status'];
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
    await pool.query(`UPDATE scheduled_reports SET ${updates.join(', ')} WHERE id = ?`, values);
    const [rows] = await pool.query('SELECT * FROM scheduled_reports WHERE id = ?', [id]);
    return rows[0];
  },

  async deleteScheduledReport(id) {
    await pool.query('DELETE FROM scheduled_reports WHERE id = ?', [id]);
  },

  async generateReport(type, params) {
    switch (type) {
      case 'sales':
        return this._generateSalesReport(params);
      case 'supplier':
        return this._generateSupplierReport(params);
      case 'inventory':
        return this._generateInventoryReport(params);
      case 'kpi':
        return this._generateKpiReport(params);
      case 'bi':
        return this._generateBiReport(params);
      case 'orders':
        return this._generateOrdersReport(params);
      case 'users':
        return this._generateUsersReport(params);
      case 'pos':
        return this._generatePosReport(params);
      case 'profit-loss':
        return this._generateProfitLossReport(params);
      default:
        return { message: `Report type "${type}" generated`, generated_at: new Date().toISOString() };
    }
  },

  async _generateSalesReport(params) {
    const year = params?.year || new Date().getFullYear();
    let trendQuery = 'SELECT * FROM sales_trend WHERE year = ?';
    const trendParams = [year];
    if (params?.monthFrom) {
      trendQuery += ' AND month_number >= ?';
      trendParams.push(parseInt(params.monthFrom, 10));
    }
    if (params?.monthTo) {
      trendQuery += ' AND month_number <= ?';
      trendParams.push(parseInt(params.monthTo, 10));
    }
    trendQuery += ' ORDER BY month_number';
    const [trend] = await pool.query(trendQuery, trendParams);

    let txQuery = 'SELECT * FROM sales_transactions WHERE 1=1';
    const txParams = [];
    if (params?.dateFrom) {
      txQuery += ' AND transaction_date >= ?';
      txParams.push(params.dateFrom);
    }
    if (params?.dateTo) {
      txQuery += ' AND transaction_date <= ?';
      txParams.push(params.dateTo);
    }
    txQuery += ' ORDER BY transaction_date DESC';
    const [transactions] = await pool.query(txQuery, txParams);

    const [summary] = await pool.query(
      `SELECT COUNT(*) as total_transactions,
              COALESCE(SUM(total_amount), 0) as total_revenue,
              COALESCE(AVG(total_amount), 0) as avg_order_value
       FROM sales_transactions`
    );

    const [topProducts] = await pool.query(
      'SELECT * FROM top_products ORDER BY rank_position LIMIT 10'
    );

    return {
      type: 'sales',
      title: 'Sales Report',
      data: { trend, transactions, topProducts, summary: summary[0] },
      generated_at: new Date().toISOString()
    };
  },

  async _generateSupplierReport(params) {
    let query = 'SELECT * FROM suppliers WHERE 1=1';
    const queryParams = [];
    if (params?.status) {
      query += ' AND status = ?';
      queryParams.push(params.status);
    }
    query += ' ORDER BY rating DESC';
    const [suppliers] = await pool.query(query, queryParams);

    const [summary] = await pool.query(
      `SELECT COUNT(*) as total_suppliers,
              COALESCE(AVG(rating), 0) as avg_rating,
              COALESCE(SUM(annual_spend), 0) as total_spend
       FROM suppliers`
    );

    return {
      type: 'supplier',
      title: 'Supplier Report',
      data: { suppliers, summary: summary[0] },
      generated_at: new Date().toISOString()
    };
  },

  async _generateInventoryReport(params) {
    let query = 'SELECT * FROM inventory_items WHERE 1=1';
    const queryParams = [];
    if (params?.status) {
      query += ' AND status = ?';
      queryParams.push(params.status);
    }
    if (params?.category) {
      query += ' AND category = ?';
      queryParams.push(params.category);
    }
    query += ' ORDER BY status, name';
    const [items] = await pool.query(query, queryParams);

    const [summary] = await pool.query(
      `SELECT COUNT(*) as total_items,
              COALESCE(SUM(value), 0) as total_value,
              SUM(CASE WHEN status = 'Critical' THEN 1 ELSE 0 END) as critical_count,
              SUM(CASE WHEN status = 'Low' THEN 1 ELSE 0 END) as low_count,
              SUM(CASE WHEN status = 'Healthy' THEN 1 ELSE 0 END) as healthy_count
       FROM inventory_items`
    );

    return {
      type: 'inventory',
      title: 'Inventory Report',
      data: { items, summary: summary[0] },
      generated_at: new Date().toISOString()
    };
  },

  async _generateKpiReport(params) {
    const [kpis] = await pool.query('SELECT * FROM kpis ORDER BY name');

    const [salesTrend] = await pool.query(
      `SELECT month_name as month, sales, revenue, profit
       FROM sales_trend WHERE year = ?
       ORDER BY month_number`,
      [params?.year || new Date().getFullYear()]
    );

    const kpiSummary = kpis.map(k => ({
      name: k.name,
      value: parseFloat(k.value),
      target: parseFloat(k.target),
      unit: k.unit,
      percentage: Math.min((parseFloat(k.value) / parseFloat(k.target)) * 100, 100).toFixed(1)
    }));

    const metTargets = kpis.filter(k => parseFloat(k.value) >= parseFloat(k.target)).length;

    return {
      type: 'kpi',
      title: 'KPI Report',
      data: { kpis: kpiSummary, salesTrend, summary: { total_kpis: kpis.length, met_targets: metTargets, missed_targets: kpis.length - metTargets } },
      generated_at: new Date().toISOString()
    };
  },

  async _generateBiReport(params) {
    const [biInsights] = await pool.query('SELECT * FROM bi_insights ORDER BY confidence DESC');
    const [revenueForecast] = await pool.query('SELECT * FROM revenue_forecast ORDER BY month_label');

    return {
      type: 'bi',
      title: 'Business Intelligence Report',
      data: { insights: biInsights, forecast: revenueForecast },
      generated_at: new Date().toISOString()
    };
  },

  async _generateOrdersReport(params) {
    let query = 'SELECT * FROM purchase_orders WHERE 1=1';
    const queryParams = [];
    if (params?.status) {
      query += ' AND status = ?';
      queryParams.push(params.status);
    }
    if (params?.dateFrom) {
      query += ' AND order_date >= ?';
      queryParams.push(params.dateFrom);
    }
    if (params?.dateTo) {
      query += ' AND order_date <= ?';
      queryParams.push(params.dateTo);
    }
    query += ' ORDER BY order_date DESC';
    const [orders] = await pool.query(query, queryParams);

    const [summary] = await pool.query(
      `SELECT COUNT(*) as total_orders,
              COALESCE(SUM(amount), 0) as total_value,
              SUM(CASE WHEN status = 'Confirmed' THEN 1 ELSE 0 END) as confirmed,
              SUM(CASE WHEN status = 'In Transit' THEN 1 ELSE 0 END) as in_transit,
              SUM(CASE WHEN status = 'Draft' THEN 1 ELSE 0 END) as draft,
              SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending
       FROM purchase_orders`
    );

    return {
      type: 'orders',
      title: 'Purchase Orders Report',
      data: { orders, summary: summary[0] },
      generated_at: new Date().toISOString()
    };
  },

  async _generateUsersReport(params) {
    let query = 'SELECT id, name, username, email, phone, role, department, status, last_login, created_at FROM users WHERE 1=1';
    const queryParams = [];
    if (params?.role) {
      query += ' AND role = ?';
      queryParams.push(params.role);
    }
    if (params?.status) {
      query += ' AND status = ?';
      queryParams.push(params.status);
    }
    query += ' ORDER BY created_at DESC';
    const [users] = await pool.query(query, queryParams);

    const [summary] = await pool.query(
      `SELECT COUNT(*) as total_users,
              SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) as active_users,
              SUM(CASE WHEN role = 'Administrator' THEN 1 ELSE 0 END) as admins,
              SUM(CASE WHEN role = 'Manager' THEN 1 ELSE 0 END) as managers,
              SUM(CASE WHEN role = 'Staff' THEN 1 ELSE 0 END) as staff
       FROM users`
    );

    return {
      type: 'users',
      title: 'Users Report',
      data: { users, summary: summary[0] },
      generated_at: new Date().toISOString()
    };
  },

  async _generatePosReport(params) {
    let salesQuery = 'SELECT * FROM sales WHERE 1=1';
    const salesParams = [];
    if (params?.dateFrom) {
      salesQuery += ' AND DATE(created_at) >= ?';
      salesParams.push(params.dateFrom);
    }
    if (params?.dateTo) {
      salesQuery += ' AND DATE(created_at) <= ?';
      salesParams.push(params.dateTo);
    }
    salesQuery += ' ORDER BY created_at DESC';
    const [sales] = await pool.query(salesQuery, salesParams);

    const [topProducts] = await pool.query(
      `SELECT si.sku, si.name, SUM(si.quantity) as total_quantity, SUM(si.total_price) as total_revenue
       FROM sales_items si JOIN sales s ON s.id = si.sale_id
       WHERE s.status = 'Completed'
       GROUP BY si.sku, si.name ORDER BY total_quantity DESC LIMIT 10`
    );

    const [paymentSummary] = await pool.query(
      `SELECT payment_method, COUNT(*) as count, SUM(total) as total
       FROM sales WHERE status = 'Completed'
       GROUP BY payment_method`
    );

    return {
      type: 'pos',
      title: 'POS Report',
      data: { sales, topProducts, paymentSummary },
      generated_at: new Date().toISOString()
    };
  },

  async _generateProfitLossReport(params) {
    const year = params?.year || new Date().getFullYear();
    const [salesTrend] = await pool.query(
      'SELECT * FROM sales_trend WHERE year = ? ORDER BY month_number',
      [year]
    );

    const [categoryBreakdown] = await pool.query(
      'SELECT * FROM category_breakdown ORDER BY value DESC'
    );

    const totalRevenue = salesTrend.reduce((sum, r) => sum + parseFloat(r.revenue || 0), 0);
    const totalSales = salesTrend.reduce((sum, r) => sum + parseFloat(r.sales || 0), 0);
    const totalProfit = salesTrend.reduce((sum, r) => sum + parseFloat(r.profit || 0), 0);

    return {
      type: 'profit-loss',
      title: 'Profit & Loss Statement',
      data: {
        monthly: salesTrend.map(r => ({
          month: r.month_name,
          revenue: parseFloat(r.revenue),
          sales: parseFloat(r.sales),
          profit: parseFloat(r.profit),
          margin: parseFloat(r.revenue) > 0 ? ((parseFloat(r.profit) / parseFloat(r.revenue)) * 100).toFixed(1) + '%' : '0%'
        })),
        categoryBreakdown,
        summary: { totalRevenue, totalSales, totalProfit, overallMargin: totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) + '%' : '0%' }
      },
      generated_at: new Date().toISOString()
    };
  },

  async generateReportSummary(reportType, reportData) {
    const { pool } = require('../config/database');

    let summaryContext = '';
    switch (reportType) {
      case 'sales': {
        const s = reportData?.summary || {};
        summaryContext = `Sales Summary: ${s.total_transactions || 0} transactions, $${s.total_revenue || 0} total revenue, $${s.avg_order_value || 0} avg order value. Monthly trend data includes ${reportData?.trend?.length || 0} months.`;
        break;
      }
      case 'inventory': {
        const s = reportData?.summary || {};
        summaryContext = `Inventory: ${s.total_items || 0} items, $${s.total_value || 0} total value. ${s.critical_count || 0} critical, ${s.low_count || 0} low stock, ${s.healthy_count || 0} healthy.`;
        break;
      }
      case 'supplier': {
        const s = reportData?.summary || {};
        summaryContext = `Suppliers: ${s.total_suppliers || 0} total, avg rating ${s.avg_rating || 0}, total spend $${s.total_spend || 0}.`;
        break;
      }
      case 'kpi': {
        const s = reportData?.summary || {};
        summaryContext = `KPIs: ${s.total_kpis || 0} indicators, ${s.met_targets || 0} targets met, ${s.missed_targets || 0} missed.`;
        break;
      }
      case 'orders': {
        const s = reportData?.summary || {};
        summaryContext = `Orders: ${s.total_orders || 0} total, $${s.total_value || 0} total value. ${s.confirmed || 0} confirmed, ${s.in_transit || 0} in transit.`;
        break;
      }
      case 'users': {
        const s = reportData?.summary || {};
        summaryContext = `Users: ${s.total_users || 0} total, ${s.active_users || 0} active, ${s.admins || 0} admins, ${s.managers || 0} managers, ${s.staff || 0} staff.`;
        break;
      }
      case 'pos': {
        summaryContext = `POS: ${reportData?.sales?.length || 0} sales records, ${reportData?.topProducts?.length || 0} top products.`;
        break;
      }
      case 'profit-loss': {
        const s = reportData?.summary || {};
        summaryContext = `P&L: Revenue $${s.totalRevenue || 0}, Sales $${s.totalSales || 0}, Profit $${s.totalProfit || 0}, Margin ${s.overallMargin || '0%'}.`;
        break;
      }
      case 'bi': {
        summaryContext = `BI: ${reportData?.insights?.length || 0} insights, ${reportData?.forecast?.length || 0} forecast months.`;
        break;
      }
      default:
        summaryContext = 'Report data available.';
    }

    return {
      report_type: reportType,
      summary: summaryContext,
      generated_at: new Date().toISOString()
    };
  },
};

module.exports = ReportsModel;
