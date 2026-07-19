const NotificationsModel = require('../models/notificationsModel');
const { asyncHandler } = require('../middleware/errorHandler');

const NotificationsController = {
  getNotifications: asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit, 10) || 50;
    const data = await NotificationsModel.findAll(null, limit);
    const unreadCount = await NotificationsModel.countUnread(null);
    res.json({ success: true, data, unreadCount });
  }),

  getUnreadCount: asyncHandler(async (_req, res) => {
    const count = await NotificationsModel.countUnread(null);
    res.json({ success: true, data: { count } });
  }),

  getNewNotifications: asyncHandler(async (req, res) => {
    const sinceId = parseInt(req.query.sinceId, 10) || 0;
    const data = await NotificationsModel.findSince(null, sinceId);
    const unreadCount = await NotificationsModel.countUnread(null);
    res.json({ success: true, data, unreadCount });
  }),

  createNotification: asyncHandler(async (req, res) => {
    const notification = await NotificationsModel.create(req.body);
    res.status(201).json({ success: true, data: notification });
  }),

  markAsRead: asyncHandler(async (req, res) => {
    await NotificationsModel.markAsRead(parseInt(req.params.id, 10));
    res.json({ success: true, message: 'Notification marked as read' });
  }),

  markAllAsRead: asyncHandler(async (_req, res) => {
    await NotificationsModel.markAllAsRead(null);
    res.json({ success: true, message: 'All notifications marked as read' });
  }),

  clearAll: asyncHandler(async (_req, res) => {
    await NotificationsModel.clearAll(null);
    res.json({ success: true, message: 'All notifications cleared' });
  }),

  deleteNotification: asyncHandler(async (req, res) => {
    await NotificationsModel.deleteById(parseInt(req.params.id, 10));
    res.json({ success: true, message: 'Notification deleted' });
  }),
};

module.exports = NotificationsController;
