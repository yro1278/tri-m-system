const { generateInsights, clearCache } = require('../services/grokService');
const { asyncHandler } = require('../middleware/errorHandler');

const AiInsightsController = {
  getInsights: asyncHandler(async (req, res) => {
    const forceRefresh = req.query.refresh === 'true';
    const { insights, cached } = await generateInsights(forceRefresh);
    res.json({
      success: true,
      data: insights,
      meta: { cached, generated_at: insights.generated_at },
    });
  }),

  refreshInsights: asyncHandler(async (_req, res) => {
    clearCache();
    const { insights } = await generateInsights(true);
    res.json({
      success: true,
      data: insights,
      meta: { cached: false, generated_at: insights.generated_at },
    });
  }),
};

module.exports = AiInsightsController;
