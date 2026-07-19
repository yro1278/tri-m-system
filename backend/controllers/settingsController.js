const SettingsModel = require('../models/settingsModel');
const { asyncHandler } = require('../middleware/errorHandler');

const SettingsController = {
  getAll: asyncHandler(async (_req, res) => {
    const data = await SettingsModel.findAll();
    res.json({ success: true, data });
  }),

  getByCategory: asyncHandler(async (req, res) => {
    const data = await SettingsModel.findByCategory(req.params.category);
    res.json({ success: true, data });
  }),

  get: asyncHandler(async (req, res) => {
    const setting = await SettingsModel.get(req.params.key);
    if (!setting) return res.status(404).json({ success: false, message: 'Setting not found' });
    res.json({ success: true, data: setting });
  }),

  set: asyncHandler(async (req, res) => {
    const { key, value, category } = req.body;
    if (!key || value === undefined) {
      return res.status(400).json({ success: false, message: 'Key and value are required' });
    }
    const setting = await SettingsModel.set(key, value, category);
    res.json({ success: true, data: setting });
  }),

  bulkUpdate: asyncHandler(async (req, res) => {
    const { settings } = req.body;
    if (!Array.isArray(settings)) {
      return res.status(400).json({ success: false, message: 'Settings array is required' });
    }
    await SettingsModel.bulkUpdate(settings);
    res.json({ success: true, message: 'Settings updated successfully' });
  }),

  delete: asyncHandler(async (req, res) => {
    await SettingsModel.delete(req.params.key);
    res.json({ success: true, message: 'Setting deleted successfully' });
  }),
};

module.exports = SettingsController;
