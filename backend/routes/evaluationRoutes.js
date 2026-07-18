const express = require('express');
const router = express.Router();
const EvaluationController = require('../controllers/evaluationController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/suppliers', EvaluationController.getSupplierMetrics);
router.get('/history/:supplierId', EvaluationController.getSupplierHistory);
router.post('/', EvaluationController.addEvaluation);
router.put('/scores/:supplierId', EvaluationController.updateSupplierScores);

module.exports = router;
