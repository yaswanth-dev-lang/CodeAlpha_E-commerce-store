const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

function extractToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  const payload = jwt.verify(token, env.jwt.secret);
  if (!payload || payload.type !== 'user' || !payload.id) {
    throw new AppError('Invalid customer session token.', 401);
  }

  const [rows] = await pool.execute(
    'SELECT id, full_name, email, phone, avatar_url, is_active FROM users WHERE id = ? LIMIT 1',
    [payload.id]
  );

  if (!rows.length || !rows[0].is_active) {
    throw new AppError('Account not found or deactivated.', 401);
  }

  req.user = rows[0];
  next();
});

const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, env.jwt.secret);
    if (payload && payload.type === 'user' && payload.id) {
      const [rows] = await pool.execute(
        'SELECT id, full_name, email, phone, avatar_url, is_active FROM users WHERE id = ? LIMIT 1',
        [payload.id]
      );
      if (rows.length && rows[0].is_active) req.user = rows[0];
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
});

module.exports = { requireAuth, optionalAuth, extractToken };
