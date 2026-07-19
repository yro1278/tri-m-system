const PurchaseOrderModel = require('../models/purchaseOrderModel');
const { asyncHandler } = require('../middleware/errorHandler');

const PurchaseOrderController = {
  getAll: asyncHandler(async (req, res) => {
    const { status, supplier, search, limit, offset } = req.query;
    const data = await PurchaseOrderModel.findAll({ status, supplier, search, limit, offset });
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const po = await PurchaseOrderModel.findById(req.params.id);
    if (!po) return res.status(404).json({ success: false, message: 'Purchase order not found' });
    res.json({ success: true, data: po });
  }),

  create: asyncHandler(async (req, res) => {
    const po = await PurchaseOrderModel.create(req.body);
    res.status(201).json({ success: true, data: po });
  }),

  update: asyncHandler(async (req, res) => {
    const po = await PurchaseOrderModel.update(req.params.id, req.body);
    if (!po) return res.status(404).json({ success: false, message: 'Purchase order not found' });
    res.json({ success: true, data: po });
  }),

  delete: asyncHandler(async (req, res) => {
    const po = await PurchaseOrderModel.findById(req.params.id);
    if (!po) return res.status(404).json({ success: false, message: 'Purchase order not found' });
    await PurchaseOrderModel.delete(req.params.id);
    res.json({ success: true, message: 'Purchase order deleted successfully' });
  }),

  getSummary: asyncHandler(async (_req, res) => {
    const data = await PurchaseOrderModel.getSummary();
    res.json({ success: true, data });
  }),
};

module.exports = PurchaseOrderController;
