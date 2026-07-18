const BiModel = require('../models/biModel');
const { asyncHandler } = require('../middleware/errorHandler');

const BiController = {
  getForecast: asyncHandler(async (_req, res) => {
    const data = await BiModel.getForecast();
    res.json({ success: true, data });
  }),

  getInsights: asyncHandler(async (_req, res) => {
    const data = await BiModel.getInsights();
    res.json({ success: true, data });
  }),

  getInsightById: asyncHandler(async (req, res) => {
    const insight = await BiModel.getInsightById(req.params.id);
    if (!insight) return res.status(404).json({ success: false, message: 'Insight not found' });
    res.json({ success: true, data: insight });
  }),

  createInsight: asyncHandler(async (req, res) => {
    const insight = await BiModel.createInsight(req.body);
    res.status(201).json({ success: true, data: insight });
  }),

  deleteInsight: asyncHandler(async (req, res) => {
    await BiModel.deleteInsight(req.params.id);
    res.json({ success: true, message: 'Insight deleted successfully' });
  }),
};

module.exports = BiController;
