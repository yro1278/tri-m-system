const MerchandiseModel = require('../models/merchandiseModel');
const { asyncHandler } = require('../middleware/errorHandler');

const MerchandiseController = {
  getAll: asyncHandler(async (req, res) => {
    const { category, status, search, limit, offset } = req.query;
    const data = await MerchandiseModel.findAll({ category, status, search, limit, offset });
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const item = await MerchandiseModel.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  }),

  create: asyncHandler(async (req, res) => {
    const item = await MerchandiseModel.create(req.body);
    res.status(201).json({ success: true, data: item });
  }),

  update: asyncHandler(async (req, res) => {
    const item = await MerchandiseModel.update(req.params.id, req.body);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  }),

  delete: asyncHandler(async (req, res) => {
    const item = await MerchandiseModel.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    await MerchandiseModel.delete(req.params.id);
    res.json({ success: true, message: 'Item deleted successfully' });
  }),

  getSummary: asyncHandler(async (_req, res) => {
    const data = await MerchandiseModel.getSummary();
    res.json({ success: true, data });
  }),
};

module.exports = MerchandiseController;
