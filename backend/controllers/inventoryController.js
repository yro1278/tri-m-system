const InventoryModel = require('../models/inventoryModel');
const NotificationsModel = require('../models/notificationsModel');
const { asyncHandler } = require('../middleware/errorHandler');

const InventoryController = {
  getAll: asyncHandler(async (req, res) => {
    const { category, status, search, limit, offset } = req.query;
    const data = await InventoryModel.findAll({ category, status, search, limit, offset });
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const item = await InventoryModel.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  }),

  getBySku: asyncHandler(async (req, res) => {
    const item = await InventoryModel.findBySku(req.params.sku);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  }),

  create: asyncHandler(async (req, res) => {
    const item = await InventoryModel.create(req.body);
    try {
      await NotificationsModel.create({
        user_id: req.user?.id || null,
        type: 'product_added',
        title: 'New Inventory Item Added',
        description: `Item "${req.body.name || item.name || 'Unknown'}" (SKU: ${req.body.sku || item.sku || 'N/A'}) has been added to inventory.`,
      });
      const qty = req.body.quantity || item.quantity || 0;
      const threshold = req.body.reorder_level || item.reorder_level || 10;
      if (qty === 0) {
        await NotificationsModel.create({
          user_id: req.user?.id || null,
          type: 'out_of_stock',
          title: 'New Item Out of Stock',
          description: `Item "${req.body.name || item.name || 'Unknown'}" was added with 0 stock.`,
        });
      } else if (qty <= threshold) {
        await NotificationsModel.create({
          user_id: req.user?.id || null,
          type: 'low_stock',
          title: 'New Item Low Stock Alert',
          description: `Item "${req.body.name || item.name || 'Unknown'}" was added with only ${qty} units (threshold: ${threshold}).`,
        });
      }
    } catch (e) { /* notification failure should not block inventory */ }
    res.status(201).json({ success: true, data: item });
  }),

  update: asyncHandler(async (req, res) => {
    const oldItem = await InventoryModel.findById(req.params.id);
    const item = await InventoryModel.update(req.params.id, req.body);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    try {
      const itemName = item.name || req.body.name || 'Unknown';
      await NotificationsModel.create({
        user_id: req.user?.id || null,
        type: 'product_updated',
        title: 'Inventory Item Updated',
        description: `Item "${itemName}" (SKU: ${item.sku || 'N/A'}) has been updated.`,
      });
      const newQty = req.body.quantity !== undefined ? req.body.quantity : item.quantity;
      const threshold = req.body.reorder_level !== undefined ? req.body.reorder_level : (item.reorder_level || 10);
      const oldQty = oldItem ? oldItem.quantity : null;
      if (newQty === 0 && oldQty !== 0) {
        await NotificationsModel.create({
          user_id: req.user?.id || null,
          type: 'out_of_stock',
          title: 'Item Out of Stock',
          description: `Item "${itemName}" is now out of stock (0 units remaining).`,
        });
      } else if (newQty > 0 && newQty <= threshold && (oldQty === null || oldQty > threshold)) {
        await NotificationsModel.create({
          user_id: req.user?.id || null,
          type: 'low_stock',
          title: 'Low Stock Alert',
          description: `Item "${itemName}" is running low: ${newQty} units remaining (threshold: ${threshold}).`,
        });
      }
    } catch (e) { /* notification failure should not block inventory */ }
    res.json({ success: true, data: item });
  }),

  delete: asyncHandler(async (req, res) => {
    const item = await InventoryModel.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    await InventoryModel.delete(req.params.id);
    res.json({ success: true, message: 'Item deleted successfully' });
  }),

  getSummary: asyncHandler(async (_req, res) => {
    const data = await InventoryModel.getSummary();
    res.json({ success: true, data });
  }),

  getLowStock: asyncHandler(async (_req, res) => {
    const data = await InventoryModel.getLowStock();
    res.json({ success: true, data });
  }),
};

module.exports = InventoryController;
