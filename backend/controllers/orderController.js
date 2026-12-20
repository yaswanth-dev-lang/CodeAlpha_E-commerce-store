const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const orderModel = require('../models/orderModel');
const orderService = require('../services/orderService');
const { sanitizeText, isValidEmail, parsePositiveInt } = require('../utils/validators');

const create = asyncHandler(async (req, res) => {
  const payload = {
    fullName: sanitizeText(req.body.fullName, 120),
    phone: sanitizeText(req.body.phone, 30),
    email: sanitizeText(req.body.email, 191) || req.user.email,
    streetAddress: sanitizeText(req.body.streetAddress, 255),
    city: sanitizeText(req.body.city, 100),
    state: sanitizeText(req.body.state, 100),
    postalCode: sanitizeText(req.body.postalCode, 20),
    country: sanitizeText(req.body.country, 80) || 'United States',
    paymentMethod: req.body.paymentMethod === 'simulated_card' ? 'simulated_card' : 'cod',
    couponCode: sanitizeText(req.body.couponCode, 40) || null,
    notes: sanitizeText(req.body.notes, 500) || null,
  };

  if (!payload.fullName || !payload.phone || !payload.streetAddress || !payload.city || !payload.state || !payload.postalCode) {
    throw new AppError('Please fill in all required shipping address fields.', 400);
  }
  if (!isValidEmail(payload.email)) {
    throw new AppError('Please provide a valid contact email address.', 400);
  }

  const order = await orderService.placeOrder(req.user.id, payload);
  res.status(201).json({ success: true, message: 'Order placed successfully!', data: { order } });
});

const listMine = asyncHandler(async (req, res) => {
  const orders = await orderModel.listByUser(req.user.id);
  res.json({ success: true, data: { orders } });
});

const getMine = asyncHandler(async (req, res) => {
  const orderId = parsePositiveInt(req.params.id);
  if (!orderId) throw new AppError('Invalid order ID.', 400);

  const order = await orderModel.findById(orderId, req.user.id);
  if (!order) throw new AppError('Order not found.', 404);

  res.json({ success: true, data: { order } });
});

module.exports = { create, listMine, getMine };
