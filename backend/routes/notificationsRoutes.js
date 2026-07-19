const express = require('express');
const router = express.Router();
const NotificationsController = require('../controllers/notificationsController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', NotificationsController.getNotifications);
router.get('/unread-count', NotificationsController.getUnreadCount);
router.get('/new', NotificationsController.getNewNotifications);
router.post('/', NotificationsController.createNotification);
router.put('/:id/read', NotificationsController.markAsRead);
router.put('/read-all', NotificationsController.markAllAsRead);
router.delete('/clear-all', NotificationsController.clearAll);
router.delete('/:id', NotificationsController.deleteNotification);

module.exports = router;
