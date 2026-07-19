const SupplierModel = require('../models/supplierModel');
const NotificationsModel = require('../models/notificationsModel');
const { asyncHandler } = require('../middleware/errorHandler');

const SupplierController = {
  getAll: asyncHandler(async (req, res) => {
    const { status, search, limit, offset } = req.query;
    const data = await SupplierModel.findAll({ status, search, limit, offset });
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const supplier = await SupplierModel.findById(req.params.id);
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' });
    res.json({ success: true, data: supplier });
  }),

  create: asyncHandler(async (req, res) => {
    const supplier = await SupplierModel.create(req.body);
    try {
      await NotificationsModel.create({
        user_id: req.user?.id || null,
        type: 'supplier_update',
        title: 'New Supplier Added',
        description: `Supplier "${req.body.name || supplier.name || 'Unknown'}" has been added to the system.`,
      });
    } catch (e) { /* notification failure should not block supplier creation */ }
    res.status(201).json({ success: true, data: supplier });
  }),

  update: asyncHandler(async (req, res) => {
    const supplier = await SupplierModel.update(req.params.id, req.body);
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' });
    try {
      await NotificationsModel.create({
        user_id: req.user?.id || null,
        type: 'supplier_update',
        title: 'Supplier Updated',
        description: `Supplier "${supplier.name || req.body.name || 'Unknown'}" has been updated.`,
      });
    } catch (e) { /* notification failure should not block supplier update */ }
    res.json({ success: true, data: supplier });
  }),

  delete: asyncHandler(async (req, res) => {
    const supplier = await SupplierModel.findById(req.params.id);
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' });
    await SupplierModel.delete(req.params.id);
    res.json({ success: true, message: 'Supplier deleted successfully' });
  }),

  getMetrics: asyncHandler(async (_req, res) => {
    const data = await SupplierModel.getMetrics();
    res.json({ success: true, data });
  }),

  getRadarData: asyncHandler(async (_req, res) => {
    const metrics = await SupplierModel.getMetrics();
    const radarData = [
      { metric: 'Quality', A: metrics[0]?.quality || 94, B: metrics[1]?.quality || 78, C: metrics[2]?.quality || 87 },
      { metric: 'Delivery', A: metrics[0]?.delivery || 91, B: metrics[1]?.delivery || 84, C: metrics[2]?.delivery || 97 },
      { metric: 'Cost Eff.', A: metrics[0]?.cost || 87, B: metrics[1]?.cost || 92, C: metrics[2]?.cost || 74 },
      { metric: 'Reliability', A: metrics[0]?.reliability || 96, B: metrics[1]?.reliability || 80, C: metrics[2]?.reliability || 89 },
      { metric: 'Support', A: 92, B: 75, C: 84 },
    ];
    res.json({ success: true, data: radarData });
  }),
};

module.exports = SupplierController;
