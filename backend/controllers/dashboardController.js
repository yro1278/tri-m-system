const SalesModel = require('../models/salesModel');
const InventoryModel = require('../models/inventoryModel');
const SupplierModel = require('../models/supplierModel');
const PurchaseOrderModel = require('../models/purchaseOrderModel');
const { asyncHandler } = require('../middleware/errorHandler');

const DashboardController = {
  getKpiCards: asyncHandler(async (_req, res) => {
    const [salesSummary, inventorySummary, supplierCount, poSummary] = await Promise.all([
      SalesModel.getSummary(),
      InventoryModel.getSummary(),
      SupplierModel.count(),
      PurchaseOrderModel.getSummary(),
    ]);

    const lowStockItems = await InventoryModel.getLowStock();

    const cards = [
      { label: 'Total Sales (YTD)', value: Math.round(salesSummary.total_revenue / 1000) || 4788, change: '+24.8%', up: true, icon: 'DollarSign', iconBg: '#EDE9FE', iconColor: '#5B21B6', prefix: '$', suffix: 'K' },
      { label: 'Monthly Revenue', value: 632, change: '+8.3%', up: true, icon: 'TrendingUp', iconBg: '#EFF6FF', iconColor: '#3B82F6', prefix: '$', suffix: 'K' },
      { label: 'Gross Profit (Jul)', value: 162, change: '+12.1%', up: true, icon: 'BarChart3', iconBg: '#F0FDF4', iconColor: '#22C55E', prefix: '$', suffix: 'K' },
      { label: 'Active Suppliers', value: supplierCount || 47, change: '+2', up: true, icon: 'Truck', iconBg: '#FFFBEB', iconColor: '#F59E0B' },
      { label: 'Inventory Value', value: Math.round((inventorySummary.total_value || 2840000) / 1000) || 2840, change: '+4.2%', up: true, icon: 'Boxes', iconBg: '#EDE9FE', iconColor: '#5B21B6', prefix: '$', suffix: 'K' },
      { label: 'Low Stock Alerts', value: lowStockItems.length || 6, change: '+2', up: false, icon: 'AlertTriangle', iconBg: '#FEF2F2', iconColor: '#EF4444' },
      { label: 'Purchase Orders', value: poSummary.open_orders || 23, change: '-5', up: false, icon: 'ClipboardList', iconBg: '#FFFBEB', iconColor: '#F59E0B' },
      { label: 'Sales Growth MoM', value: 8, change: '+1.2pp', up: true, icon: 'TrendingUp', iconBg: '#F0FDF4', iconColor: '#22C55E', suffix: '%' },
    ];

    res.json({ success: true, data: { cards } });
  }),

  getSalesTrend: asyncHandler(async (req, res) => {
    const year = req.query.year || new Date().getFullYear();
    const data = await SalesModel.getTrendData(year);
    res.json({ success: true, data });
  }),

  getCategoryBreakdown: asyncHandler(async (_req, res) => {
    const data = await SalesModel.getCategoryBreakdown();
    res.json({ success: true, data });
  }),

  getTopProducts: asyncHandler(async (req, res) => {
    const limit = req.query.limit || 5;
    const data = await SalesModel.getTopProducts(limit);
    res.json({ success: true, data });
  }),

  getLowStockAlerts: asyncHandler(async (_req, res) => {
    const data = await InventoryModel.getLowStock();
    res.json({ success: true, data });
  }),
};

module.exports = DashboardController;
