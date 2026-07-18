const express = require('express');
const router = express.Router();
const ReportsController = require('../controllers/reportsController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/types', ReportsController.getReportTypes);
router.get('/scheduled', ReportsController.getScheduledReports);
router.post('/scheduled', ReportsController.createScheduledReport);
router.put('/scheduled/:id', ReportsController.updateScheduledReport);
router.delete('/scheduled/:id', ReportsController.deleteScheduledReport);
router.get('/generate/:type', ReportsController.generateReport);
router.post('/summary', ReportsController.generateReportSummary);

module.exports = router;
