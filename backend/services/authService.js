const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const userModel = require('../models/userModel');
const adminModel = require('../models/adminModel');

function signToken(payload) {
  return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
}

async function registerCustomer({ fullName, email, password, phone }) {
  const existing = await userModel.findByEmail(email);
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userModel.create({ fullName, email, passwordHash, phone });
  const token = signToken({ id: user.id, email: user.email, type: 'user' });
  return { token, user };
}

async function loginCustomer({ email, password }) {
  const user = await userModel.findByEmail(email);
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }
  if (!user.is_active) {
    throw new AppError('Your account has been deactivated. Please contact support.', 403);
  }

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    throw new AppError('Invalid email or password.', 401);
  }

  const safeUser = {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    avatar_url: user.avatar_url,
    created_at: user.created_at,
  };
  const token = signToken({ id: user.id, email: user.email, type: 'user' });
  return { token, user: safeUser };
}

async function loginAdmin({ email, password }) {
  const admin = await adminModel.findByEmail(email);
  if (!admin) {
    throw new AppError('Invalid administrator credentials.', 401);
  }
  if (!admin.is_active) {
    throw new AppError('Administrator account is deactivated.', 403);
  }

  const match = await bcrypt.compare(password, admin.password_hash);
  if (!match) {
    throw new AppError('Invalid administrator credentials.', 401);
  }

  const safeAdmin = {
    id: admin.id,
    full_name: admin.full_name,
    email: admin.email,
    role: admin.role,
  };
  const token = signToken({ id: admin.id, email: admin.email, role: admin.role, type: 'admin' });
  return { token, admin: safeAdmin };
}

module.exports = { registerCustomer, loginCustomer, loginAdmin };
