const PosModel = require('../models/posModel');
const NotificationsModel = require('../models/notificationsModel');
const { asyncHandler } = require('../middleware/errorHandler');

const PosController = {
  searchProducts: asyncHandler(async (req, res) => {
    const { q } = req.query;
    const data = q ? await PosModel.searchProducts(q) : await PosModel.getAllProducts();
    res.json({ success: true, data });
  }),

  getProductBySku: asyncHandler(async (req, res) => {
    const data = await PosModel.getProductBySku(req.params.sku);
    if (!data) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data });
  }),

  createSale: asyncHandler(async (req, res) => {
    const { customer_name, items, payment_method, amount_tendered, discount, discount_type, payment_reference } = req.body;
    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Sale must contain at least one item' });
    }
    const subtotal = items.reduce((sum, it) => sum + (it.unit_price * it.quantity), 0);
    const discountAmt = discount_type === 'fixed' ? (parseFloat(discount) || 0) : (subtotal * (parseFloat(discount) || 0) / 100);
    const afterDiscount = subtotal - discountAmt;
    const tax = afterDiscount * 0.12;
    const total = afterDiscount + tax;
    const tendered = parseFloat(amount_tendered) || total;
    const change_amount = Math.max(0, tendered - total);

    const data = await PosModel.createSale({
      customer_name: customer_name || 'Walk-in Customer',
      subtotal, discount: discountAmt, discount_type: discount_type || 'percentage',
      tax, total, payment_method: payment_method || 'Cash',
      amount_tendered: tendered, change_amount, items, payment_reference,
    });

    try {
      const itemCount = items ? items.length : 0;
      await NotificationsModel.create({
        user_id: req.user?.id || null,
        type: 'order_completed',
        title: 'New Sale Completed',
        description: `A sale of ₱${total.toFixed(2)} was completed. ${itemCount} item(s) sold to ${customer_name || 'Walk-in Customer'}.`,
      });
    } catch (e) { /* notification failure should not block sale */ }

    res.status(201).json({ success: true, data });
  }),

  getSales: asyncHandler(async (req, res) => {
    const data = await PosModel.getSales(req.query);
    res.json({ success: true, data });
  }),

  getSaleById: asyncHandler(async (req, res) => {
    const data = await PosModel.getSaleById(req.params.id);
    if (!data) return res.status(404).json({ success: false, message: 'Sale not found' });
    res.json({ success: true, data });
  }),

  getSalesReport: asyncHandler(async (req, res) => {
    const data = await PosModel.getSalesReport(req.query);
    res.json({ success: true, data });
  }),

  getTopSellingProducts: asyncHandler(async (req, res) => {
    const data = await PosModel.getTopSellingProducts(req.query);
    res.json({ success: true, data });
  }),

  getRevenueReport: asyncHandler(async (req, res) => {
    const data = await PosModel.getRevenueReport(req.query);
    res.json({ success: true, data });
  }),
};

module.exports = PosController;
