const express = require('express');
const router = express.Router();
const SalesController = require('../controllers/salesController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/trend', SalesController.getTrendData);
router.get('/categories', SalesController.getCategoryBreakdown);
router.get('/top-products', SalesController.getTopProducts);
router.get('/transactions', SalesController.getTransactions);
router.post('/transactions', SalesController.createTransaction);
router.get('/summary', SalesController.getSummary);

module.exports = router;
