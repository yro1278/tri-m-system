const express = require('express');
const router = express.Router();
const InventoryController = require('../controllers/inventoryController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', InventoryController.getAll);
router.get('/summary', InventoryController.getSummary);
router.get('/low-stock', InventoryController.getLowStock);
router.get('/sku/:sku', InventoryController.getBySku);
router.get('/:id', InventoryController.getById);
router.post('/', InventoryController.create);
router.put('/:id', InventoryController.update);
router.delete('/:id', InventoryController.delete);

module.exports = router;
