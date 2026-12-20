const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const wishlistModel = require('../models/wishlistModel');
const productModel = require('../models/productModel');
const { parsePositiveInt } = require('../utils/validators');

const list = asyncHandler(async (req, res) => {
  const items = await wishlistModel.listByUser(req.user.id);
  res.json({ success: true, data: { items, ids: items.map((i) => i.id) } });
});

const add = asyncHandler(async (req, res) => {
  const productId = parsePositiveInt(req.params.productId);
  if (!productId) throw new AppError('Valid productId is required.', 400);
  const product = await productModel.findByIdOrSlug(productId);
  if (!product) throw new AppError('Product not found.', 404);

  await wishlistModel.add(req.user.id, productId);
  const ids = await wishlistModel.getProductIds(req.user.id);
  res.status(201).json({ success: true, message: 'Saved to wishlist.', data: { ids } });
});

const remove = asyncHandler(async (req, res) => {
  const productId = parsePositiveInt(req.params.productId);
  if (!productId) throw new AppError('Valid productId is required.', 400);

  await wishlistModel.remove(req.user.id, productId);
  const ids = await wishlistModel.getProductIds(req.user.id);
  res.json({ success: true, message: 'Removed from wishlist.', data: { ids } });
});

module.exports = { list, add, remove };
