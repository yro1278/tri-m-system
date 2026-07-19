const express = require('express');
const router = express.Router();
const AuditController = require('../controllers/auditController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', AuditController.getAll);
router.get('/count', AuditController.getCount);
router.get('/:id', AuditController.getById);
router.post('/', authorize('Administrator', 'Admin'), AuditController.create);

module.exports = router;
