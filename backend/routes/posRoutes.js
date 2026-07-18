const express = require('express');
const router = express.Router();
const PosController = require('../controllers/posController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/products', PosController.searchProducts);
router.get('/products/sku/:sku', PosController.getProductBySku);
router.post('/checkout', PosController.createSale);
router.get('/sales', PosController.getSales);
router.get('/sales/:id', PosController.getSaleById);
router.get('/reports/sales', PosController.getSalesReport);
router.get('/reports/top-products', PosController.getTopSellingProducts);
router.get('/reports/revenue', PosController.getRevenueReport);

module.exports = router;
