const express = require('express');
const router = express.Router();
const BiController = require('../controllers/biController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/forecast', BiController.getForecast);
router.get('/insights', BiController.getInsights);
router.get('/insights/:id', BiController.getInsightById);
router.post('/insights', BiController.createInsight);
router.delete('/insights/:id', BiController.deleteInsight);

module.exports = router;
