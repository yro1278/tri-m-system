const express = require('express');
const router = express.Router();
const AiInsightsController = require('../controllers/aiInsightsController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/insights', AiInsightsController.getInsights);
router.post('/insights/refresh', AiInsightsController.refreshInsights);

module.exports = router;
