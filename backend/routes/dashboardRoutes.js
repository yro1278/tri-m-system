const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/kpi-cards', DashboardController.getKpiCards);
router.get('/sales-trend', DashboardController.getSalesTrend);
router.get('/category-breakdown', DashboardController.getCategoryBreakdown);
router.get('/top-products', DashboardController.getTopProducts);
router.get('/low-stock-alerts', DashboardController.getLowStockAlerts);

module.exports = router;
