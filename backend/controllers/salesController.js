const SalesModel = require('../models/salesModel');
const { asyncHandler } = require('../middleware/errorHandler');

const SalesController = {
  getTrendData: asyncHandler(async (req, res) => {
    const year = req.query.year;
    const data = await SalesModel.getTrendData(year);
    res.json({ success: true, data });
  }),

  getCategoryBreakdown: asyncHandler(async (_req, res) => {
    const data = await SalesModel.getCategoryBreakdown();
    res.json({ success: true, data });
  }),

  getTopProducts: asyncHandler(async (req, res) => {
    const limit = req.query.limit || 10;
    const data = await SalesModel.getTopProducts(limit);
    res.json({ success: true, data });
  }),

  getTransactions: asyncHandler(async (req, res) => {
    const { status, customer, dateFrom, dateTo, limit, offset } = req.query;
    const data = await SalesModel.getTransactions({ status, customer, dateFrom, dateTo, limit, offset });
    res.json({ success: true, data });
  }),

  createTransaction: asyncHandler(async (req, res) => {
    const data = await SalesModel.createTransaction(req.body);
    res.status(201).json({ success: true, data });
  }),

  getSummary: asyncHandler(async (_req, res) => {
    const data = await SalesModel.getSummary();
    res.json({ success: true, data });
  }),
};

module.exports = SalesController;
