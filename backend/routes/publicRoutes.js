const express = require('express');
const router = express.Router();
const MerchandiseModel = require('../models/merchandiseModel');
const UserModel = require('../models/userModel');
const { asyncHandler } = require('../middleware/errorHandler');

router.get('/merchandise', asyncHandler(async (req, res) => {
  const { category, status, search, limit, offset } = req.query;
  const data = await MerchandiseModel.findAll({ category, status: status || 'Active', search, limit, offset });
  res.json({ success: true, data });
}));

router.get('/merchandise/summary', asyncHandler(async (_req, res) => {
  const data = await MerchandiseModel.getSummary();
  res.json({ success: true, data });
}));

router.get('/merchandise/:id', asyncHandler(async (req, res) => {
  const item = await MerchandiseModel.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
  res.json({ success: true, data: item });
}));

router.get('/categories', asyncHandler(async (_req, res) => {
  const data = await MerchandiseModel.findAll({ status: 'Active' });
  const cats = {};
  data.forEach(item => {
    const cat = item.category || 'Other';
    if (!cats[cat]) cats[cat] = { name: cat, count: 0, image: null };
    cats[cat].count++;
  });
  res.json({ success: true, data: Object.values(cats) });
}));

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const existing = await UserModel.findByEmail(email);
  if (existing) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const user = await UserModel.create({ name, email, password, role: 'Staff', department: 'General' });
  const jwt = require('jsonwebtoken');
  const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';
  const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department },
    },
  });
}));

module.exports = router;
