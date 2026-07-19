const express = require('express');
const router = express.Router();
const KpiController = require('../controllers/kpiController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', KpiController.getAll);
router.get('/sales-trend', KpiController.getSalesTrendLast6);
router.get('/:id', KpiController.getById);
router.put('/:id', KpiController.update);

module.exports = router;
