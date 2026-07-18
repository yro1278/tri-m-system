const ReservationModel = require('../models/reservationModel');
const CustomerModel = require('../models/customerModel');
const PosModel = require('../models/posModel');
const { asyncHandler } = require('../middleware/errorHandler');

const ReservationController = {
  getAll: asyncHandler(async (req, res) => {
    const data = await ReservationModel.findAll(req.query);
    const total = await ReservationModel.count();
    res.json({ success: true, data, total });
  }),

  getById: asyncHandler(async (req, res) => {
    const reservation = await ReservationModel.findById(req.params.id);
    if (!reservation) return res.status(404).json({ success: false, message: 'Reservation not found' });
    const items = await ReservationModel.getItems(req.params.id);
    res.json({ success: true, data: { ...reservation, items } });
  }),

  create: asyncHandler(async (req, res) => {
    const { customer_name, customer_email, customer_phone, reservation_date, pickup_date, notes, items } = req.body;
    if (!customer_name) return res.status(400).json({ success: false, message: 'Customer name is required' });
    if (!items || !items.length) return res.status(400).json({ success: false, message: 'At least one item required' });
    if (!reservation_date) return res.status(400).json({ success: false, message: 'Reservation date is required' });

    let customer_id = null;
    if (customer_email) {
      let customer = await CustomerModel.findByEmail(customer_email);
      if (!customer) {
        customer = await CustomerModel.create({ name: customer_name, email: customer_email, phone: customer_phone || '' });
      }
      customer_id = customer.id;
    }

    const enrichedItems = [];
    for (const item of items) {
      const product = await PosModel.getProductBySku(item.sku);
      enrichedItems.push({
        sku: item.sku,
        name: product ? product.name : item.name,
        quantity: item.quantity,
        unit_price: product ? parseFloat(product.price) : (parseFloat(item.unit_price) || 0),
        total_price: (product ? parseFloat(product.price) : (parseFloat(item.unit_price) || 0)) * item.quantity,
      });
    }

    const data = await ReservationModel.create({
      customer_id, customer_name, customer_email: customer_email || '',
      customer_phone: customer_phone || '', reservation_date, pickup_date, notes, items: enrichedItems,
    });
    res.status(201).json({ success: true, data });
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Ready', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }
    const data = await ReservationModel.updateStatus(req.params.id, status);

    // If completed, convert to sale
    if (status === 'Completed') {
      const reservation = await ReservationModel.findById(req.params.id);
      const items = await ReservationModel.getItems(req.params.id);
      const saleData = {
        customer_name: reservation.customer_name,
        items: items.map(i => ({ sku: i.sku, name: i.name, quantity: i.quantity, unit_price: i.unit_price, total_price: i.total_price })),
        payment_method: 'Cash',
        discount: 0,
        discount_type: 'percentage',
      };
      const sale = await PosModel.createSale(saleData);
      data.sale = sale;
    }

    res.json({ success: true, data });
  }),

  getReport: asyncHandler(async (req, res) => {
    const data = await ReservationModel.getReport(req.query);
    res.json({ success: true, data });
  }),

  getStatusReport: asyncHandler(async (_req, res) => {
    const data = await ReservationModel.getStatusReport();
    res.json({ success: true, data });
  }),
};

module.exports = ReservationController;
