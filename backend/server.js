const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const { checkDatabaseConnection } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { isValidEmail } = require('./utils/validators');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Security headers (relaxed CSP img/script for Unsplash & Google Fonts)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

// CORS
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.corsOrigins.includes(origin) || env.nodeEnv === 'development') {
        return callback(null, true);
      }
      return callback(new Error('CORS origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Static assets
app.use('/uploads', express.static(path.resolve(__dirname, 'uploads')));
const frontendDir = path.resolve(__dirname, '..', 'frontend');
app.use(express.static(frontendDir));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await checkDatabaseConnection();
    res.json({ success: true, status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({
      success: false,
      status: 'degraded',
      database: 'disconnected',
      message: 'MySQL is not reachable with current backend/.env credentials.',
    });
  }
});

// Newsletter endpoint
app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  return res.status(201).json({
    success: true,
    message: 'Welcome to NovaMart! Check your inbox for 15% off with code WELCOME15.',
  });
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// 404 for unknown API routes
app.use('/api/*', notFoundHandler);

// Custom 404 page for unknown frontend routes
app.use((req, res) => {
  res.status(404).sendFile(path.join(frontendDir, 'pages', '404.html'));
});

// Centralized error handler
app.use(errorHandler);

app.listen(env.port, async () => {
  console.log(`\n🚀 NovaMart server running at http://localhost:${env.port}`);
  console.log(`   Frontend: http://localhost:${env.port}`);
  console.log(`   API Base: http://localhost:${env.port}/api`);
  try {
    await checkDatabaseConnection();
    console.log(`   MySQL DB: connected to "${env.db.database}"`);
  } catch (err) {
    console.warn(`   MySQL DB: NOT connected (${err.code || err.message})`);
    console.warn('   → Configure backend/.env and import database/schema.sql + database/seed.sql');
  }
});

module.exports = app;
