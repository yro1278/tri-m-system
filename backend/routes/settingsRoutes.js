const express = require('express');
const router = express.Router();
const SettingsController = require('../controllers/settingsController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', SettingsController.getAll);
router.get('/category/:category', SettingsController.getByCategory);
router.get('/:key', SettingsController.get);
router.put('/', authorize('Administrator', 'Admin', 'Manager'), SettingsController.set);
router.put('/bulk', authorize('Administrator', 'Admin'), SettingsController.bulkUpdate);
router.delete('/:key', authorize('Administrator', 'Admin'), SettingsController.delete);

module.exports = router;
