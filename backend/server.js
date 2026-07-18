require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { testConnection } = require('./config/database');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request logging
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// Ensure all API responses are JSON with correct Content-Type
app.use('/api', (_req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = function (body) {
    res.setHeader('Content-Type', 'application/json');
    if (body === undefined || body === null) {
      return originalJson({ success: true, data: null });
    }
    return originalJson(body);
  };
  next();
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/sales', require('./routes/salesRoutes'));
app.use('/api/inventory', require('./routes/inventoryRoutes'));
app.use('/api/merchandise', require('./routes/merchandiseRoutes'));
app.use('/api/suppliers', require('./routes/supplierRoutes'));
app.use('/api/evaluation', require('./routes/evaluationRoutes'));
app.use('/api/purchase-orders', require('./routes/purchaseOrderRoutes'));
app.use('/api/reports', require('./routes/reportsRoutes'));
app.use('/api/kpi', require('./routes/kpiRoutes'));
app.use('/api/bi', require('./routes/biRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/users', require('./routes/avatarRoutes'));
app.use('/api/audit', require('./routes/auditRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/pos', require('./routes/posRoutes'));
app.use('/api/reservations', require('./routes/reservationRoutes'));
app.use('/api/ai', require('./routes/aiInsightsRoutes'));
app.use('/api/notifications', require('./routes/notificationsRoutes'));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API is running', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// Error handler
app.use(errorHandler);

// Start server
async function start() {
  try {
    await testConnection();
  } catch (err) {
    console.warn('⚠️ Database check failed; starting server without DB connection.');
  }

  app.listen(PORT, () => {
    console.log(`\n  ┌──────────────────────────────────────────┐`);
    console.log(`  │  Merchandising MS API Server              │`);
    console.log(`  │  Running on http://localhost:${PORT}         │`);
    console.log(`  │  Environment: ${process.env.NODE_ENV || 'development'}                    │`);
    console.log(`  └──────────────────────────────────────────┘\n`);
  });
}

start().catch(console.error);
