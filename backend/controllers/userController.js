const bcrypt = require('bcryptjs');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const userModel = require('../models/userModel');
const addressModel = require('../models/addressModel');
const { sanitizeText, isStrongPassword, parsePositiveInt } = require('../utils/validators');

const getProfile = asyncHandler(async (req, res) => {
  const user = await userModel.findById(req.user.id);
  res.json({ success: true, data: { user } });
});

const updateProfile = asyncHandler(async (req, res) => {
  const fullName = sanitizeText(req.body.fullName || req.body.full_name, 120);
  const phone = sanitizeText(req.body.phone, 30) || null;
  const avatarUrl = sanitizeText(req.body.avatarUrl || req.body.avatar_url, 500) || null;

  if (!fullName || fullName.length < 2) {
    throw new AppError('Full name must be at least 2 characters.', 400);
  }

  const user = await userModel.updateProfile(req.user.id, { fullName, phone, avatarUrl });
  res.json({ success: true, message: 'Profile updated successfully.', data: { user } });
});

const changePassword = asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');

  if (!currentPassword || !isStrongPassword(newPassword)) {
    throw new AppError('Current password and a new password (min 6 characters) are required.', 400);
  }

  const user = await userModel.findByIdWithPassword(req.user.id);
  const valid = await bcrypt.compare(currentPassword, user.password_hash);
  if (!valid) throw new AppError('Current password is incorrect.', 400);

  const hash = await bcrypt.hash(newPassword, 10);
  await userModel.updatePassword(req.user.id, hash);
  res.json({ success: true, message: 'Password updated successfully.' });
});

const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await addressModel.listByUser(req.user.id);
  res.json({ success: true, data: { addresses } });
});

const createAddress = asyncHandler(async (req, res) => {
  const data = {
    label: sanitizeText(req.body.label, 50) || 'Home',
    fullName: sanitizeText(req.body.fullName, 120),
    phone: sanitizeText(req.body.phone, 30),
    streetAddress: sanitizeText(req.body.streetAddress, 255),
    city: sanitizeText(req.body.city, 100),
    state: sanitizeText(req.body.state, 100),
    postalCode: sanitizeText(req.body.postalCode, 20),
    country: sanitizeText(req.body.country, 80) || 'United States',
    isDefault: Boolean(req.body.isDefault),
  };

  if (!data.fullName || !data.phone || !data.streetAddress || !data.city || !data.state || !data.postalCode) {
    throw new AppError('All required address fields must be provided.', 400);
  }

  const address = await addressModel.create(req.user.id, data);
  res.status(201).json({ success: true, message: 'Address saved.', data: { address } });
});

const updateAddress = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new AppError('Invalid address ID.', 400);
  const existing = await addressModel.findById(id, req.user.id);
  if (!existing) throw new AppError('Address not found.', 404);

  const data = {
    label: sanitizeText(req.body.label, 50) || existing.label,
    fullName: sanitizeText(req.body.fullName, 120) || existing.full_name,
    phone: sanitizeText(req.body.phone, 30) || existing.phone,
    streetAddress: sanitizeText(req.body.streetAddress, 255) || existing.street_address,
    city: sanitizeText(req.body.city, 100) || existing.city,
    state: sanitizeText(req.body.state, 100) || existing.state,
    postalCode: sanitizeText(req.body.postalCode, 20) || existing.postal_code,
    country: sanitizeText(req.body.country, 80) || existing.country,
    isDefault: req.body.isDefault !== undefined ? Boolean(req.body.isDefault) : existing.is_default,
  };

  const address = await addressModel.update(id, req.user.id, data);
  res.json({ success: true, message: 'Address updated.', data: { address } });
});

const deleteAddress = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new AppError('Invalid address ID.', 400);
  const removed = await addressModel.remove(id, req.user.id);
  if (!removed) throw new AppError('Address not found.', 404);
  res.json({ success: true, message: 'Address removed.' });
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  listAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
};
