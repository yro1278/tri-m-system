const express = require('express');
const router = express.Router();
const SupplierController = require('../controllers/supplierController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', SupplierController.getAll);
router.get('/metrics', SupplierController.getMetrics);
router.get('/radar-data', SupplierController.getRadarData);
router.get('/:id', SupplierController.getById);
router.post('/', SupplierController.create);
router.put('/:id', SupplierController.update);
router.delete('/:id', SupplierController.delete);

module.exports = router;
