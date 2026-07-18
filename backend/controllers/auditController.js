const AuditModel = require('../models/auditModel');
const { asyncHandler } = require('../middleware/errorHandler');

const AuditController = {
  getAll: asyncHandler(async (req, res) => {
    const { user, module, result, search, limit, offset } = req.query;
    const data = await AuditModel.findAll({ user, module, result, search, limit, offset });
    const count = await AuditModel.count({ result });
    res.json({ success: true, data, total: count });
  }),

  getById: asyncHandler(async (req, res) => {
    const data = await AuditModel.findAll({ search: req.params.id, limit: 1 });
    if (!data.length) return res.status(404).json({ success: false, message: 'Log not found' });
    res.json({ success: true, data: data[0] });
  }),

  create: asyncHandler(async (req, res) => {
    const log = await AuditModel.create(req.body);
    res.status(201).json({ success: true, data: log });
  }),

  getCount: asyncHandler(async (_req, res) => {
    const count = await AuditModel.count();
    res.json({ success: true, data: { total: count } });
  }),
};

module.exports = AuditController;
