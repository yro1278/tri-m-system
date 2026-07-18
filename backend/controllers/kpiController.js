const KpiModel = require('../models/kpiModel');
const { asyncHandler } = require('../middleware/errorHandler');

const KpiController = {
  getAll: asyncHandler(async (_req, res) => {
    const data = await KpiModel.findAll();
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const kpi = await KpiModel.findById(req.params.id);
    if (!kpi) return res.status(404).json({ success: false, message: 'KPI not found' });
    res.json({ success: true, data: kpi });
  }),

  update: asyncHandler(async (req, res) => {
    const { value } = req.body;
    if (value === undefined) {
      return res.status(400).json({ success: false, message: 'Value is required' });
    }
    const kpi = await KpiModel.update(req.params.id, value);
    if (!kpi) return res.status(404).json({ success: false, message: 'KPI not found' });
    res.json({ success: true, data: kpi });
  }),

  getSalesTrendLast6: asyncHandler(async (_req, res) => {
    const data = await KpiModel.getSalesTrendLast6();
    res.json({ success: true, data });
  }),
};

module.exports = KpiController;
