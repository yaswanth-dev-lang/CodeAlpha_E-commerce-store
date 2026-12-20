const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { sanitizeText, isValidEmail, isStrongPassword } = require('../utils/validators');
const authService = require('../services/authService');

const register = asyncHandler(async (req, res) => {
  const fullName = sanitizeText(req.body.fullName || req.body.full_name, 120);
  const email = sanitizeText(req.body.email, 191).toLowerCase();
  const password = String(req.body.password || '');
  const phone = sanitizeText(req.body.phone, 30) || null;

  if (!fullName || fullName.length < 2) {
    throw new AppError('Please enter your full name (at least 2 characters).', 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError('Please enter a valid email address.', 400);
  }
  if (!isStrongPassword(password)) {
    throw new AppError('Password must be at least 6 characters long.', 400);
  }

  const data = await authService.registerCustomer({ fullName, email, password, phone });
  res.status(201).json({ success: true, message: 'Account created successfully.', data });
});

const login = asyncHandler(async (req, res) => {
  const email = sanitizeText(req.body.email, 191).toLowerCase();
  const password = String(req.body.password || '');

  if (!isValidEmail(email) || !password) {
    throw new AppError('Please provide a valid email and password.', 400);
  }

  const data = await authService.loginCustomer({ email, password });
  res.json({ success: true, message: 'Logged in successfully.', data });
});

const logout = asyncHandler(async (_req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

const adminLogin = asyncHandler(async (req, res) => {
  const email = sanitizeText(req.body.email, 191).toLowerCase();
  const password = String(req.body.password || '');

  if (!isValidEmail(email) || !password) {
    throw new AppError('Please provide valid administrator email and password.', 400);
  }

  const data = await authService.loginAdmin({ email, password });
  res.json({ success: true, message: 'Admin login successful.', data });
});

module.exports = { register, login, logout, me, adminLogin };
