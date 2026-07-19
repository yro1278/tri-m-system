const express = require('express');
const router = express.Router();
const PurchaseOrderController = require('../controllers/purchaseOrderController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', PurchaseOrderController.getAll);
router.get('/summary', PurchaseOrderController.getSummary);
router.get('/:id', PurchaseOrderController.getById);
router.post('/', PurchaseOrderController.create);
router.put('/:id', PurchaseOrderController.update);
router.delete('/:id', PurchaseOrderController.delete);

module.exports = router;
