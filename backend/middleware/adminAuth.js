const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { extractToken } = require('./auth');

const requireAdmin = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Admin authentication required.', 401);
  }

  const payload = jwt.verify(token, env.jwt.secret);
  if (!payload || payload.type !== 'admin' || !payload.id) {
    throw new AppError('Access denied. Administrator privileges required.', 403);
  }

  const [rows] = await pool.execute(
    'SELECT id, full_name, email, role, is_active FROM admins WHERE id = ? LIMIT 1',
    [payload.id]
  );

  if (!rows.length || !rows[0].is_active) {
    throw new AppError('Admin account not found or deactivated.', 403);
  }

  req.admin = rows[0];
  next();
});

module.exports = { requireAdmin };
