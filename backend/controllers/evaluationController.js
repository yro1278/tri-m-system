const EvaluationModel = require('../models/evaluationModel');
const { asyncHandler } = require('../middleware/errorHandler');

const EvaluationController = {
  getSupplierMetrics: asyncHandler(async (_req, res) => {
    const data = await EvaluationModel.getSupplierMetrics();
    res.json({ success: true, data });
  }),

  getSupplierHistory: asyncHandler(async (req, res) => {
    const { supplierId } = req.params;
    const data = await EvaluationModel.getSupplierHistory(supplierId);
    res.json({ success: true, data });
  }),

  addEvaluation: asyncHandler(async (req, res) => {
    const data = await EvaluationModel.addEvaluation(req.body);
    res.status(201).json({ success: true, data });
  }),

  updateSupplierScores: asyncHandler(async (req, res) => {
    const { supplierId } = req.params;
    const supplier = await EvaluationModel.updateSupplierScores(supplierId, req.body);
    if (!supplier) return res.status(404).json({ success: false, message: 'Supplier not found' });
    res.json({ success: true, data: supplier });
  }),
};

module.exports = EvaluationController;
