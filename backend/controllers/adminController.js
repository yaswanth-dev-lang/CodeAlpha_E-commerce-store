const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const adminModel = require('../models/adminModel');
const productModel = require('../models/productModel');
const categoryModel = require('../models/categoryModel');
const orderModel = require('../models/orderModel');
const userModel = require('../models/userModel');
const couponModel = require('../models/couponModel');
const { sanitizeText, slugify, parsePositiveInt, parseNonNegativeNumber } = require('../utils/validators');

const VALID_ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const VALID_PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

const stats = asyncHandler(async (_req, res) => {
  const data = await adminModel.getDashboardStats();
  res.json({ success: true, data });
});

// Products
const listProducts = asyncHandler(async (req, res) => {
  const result = await productModel.listProducts({
    search: sanitizeText(req.query.search, 120),
    category: sanitizeText(req.query.category, 120),
    sort: sanitizeText(req.query.sort, 30) || 'newest',
    includeInactive: true,
    page: parsePositiveInt(req.query.page, 1),
    limit: parsePositiveInt(req.query.limit, 50),
  });
  res.json({ success: true, data: result });
});

const createProduct = asyncHandler(async (req, res) => {
  const name = sanitizeText(req.body.name, 180);
  const categoryId = parsePositiveInt(req.body.categoryId || req.body.category_id);
  const price = parseNonNegativeNumber(req.body.price);
  const discountPriceRaw = req.body.discountPrice ?? req.body.discount_price;
  const discountPrice = discountPriceRaw === '' || discountPriceRaw === null || discountPriceRaw === undefined
    ? null
    : parseNonNegativeNumber(discountPriceRaw);
  const stockQuantity = Number.parseInt(req.body.stockQuantity ?? req.body.stock_quantity ?? 0, 10);
  const sku = sanitizeText(req.body.sku, 64) || `NM-${Date.now().toString(36).toUpperCase()}`;

  if (!name || !categoryId || price === null || price <= 0) {
    throw new AppError('Name, category, and a positive price are required.', 400);
  }
  if (discountPrice !== null && discountPrice >= price) {
    throw new AppError('Discount price must be less than the original price.', 400);
  }
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
    throw new AppError('Stock quantity must be a non-negative integer.', 400);
  }

  const slug = sanitizeText(req.body.slug, 200) || `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;
  const images = Array.isArray(req.body.images)
    ? req.body.images
    : req.body.imageUrl
      ? [sanitizeText(req.body.imageUrl, 500)]
      : [];

  const product = await productModel.create({
    categoryId,
    name,
    slug,
    sku,
    shortDescription: sanitizeText(req.body.shortDescription || req.body.short_description, 320),
    description: sanitizeText(req.body.description, 5000),
    price,
    discountPrice,
    stockQuantity,
    brand: sanitizeText(req.body.brand, 100),
    isFeatured: Boolean(req.body.isFeatured ?? req.body.is_featured),
    isTrending: Boolean(req.body.isTrending ?? req.body.is_trending),
    isNewArrival: Boolean(req.body.isNewArrival ?? req.body.is_new_arrival),
    isActive: req.body.isActive !== false && req.body.is_active !== false,
    images,
  });

  res.status(201).json({ success: true, message: 'Product created.', data: { product } });
});

const updateProduct = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new AppError('Invalid product ID.', 400);
  const existing = await productModel.findByIdOrSlug(id, { includeInactive: true });
  if (!existing) throw new AppError('Product not found.', 404);

  const name = sanitizeText(req.body.name, 180) || existing.name;
  const price = req.body.price !== undefined ? parseNonNegativeNumber(req.body.price) : existing.price;
  const discountPriceRaw = req.body.discountPrice ?? req.body.discount_price;
  const discountPrice = discountPriceRaw === '' || discountPriceRaw === null
    ? null
    : discountPriceRaw !== undefined
      ? parseNonNegativeNumber(discountPriceRaw)
      : existing.discount_price;

  if (discountPrice !== null && discountPrice >= price) {
    throw new AppError('Discount price must be less than the original price.', 400);
  }

  const images = Array.isArray(req.body.images)
    ? req.body.images
    : req.body.imageUrl
      ? [sanitizeText(req.body.imageUrl, 500)]
      : null;

  const product = await productModel.update(id, {
    categoryId: parsePositiveInt(req.body.categoryId ?? req.body.category_id, existing.category_id),
    name,
    slug: sanitizeText(req.body.slug, 200) || existing.slug,
    sku: sanitizeText(req.body.sku, 64) || existing.sku,
    shortDescription: req.body.shortDescription !== undefined ? sanitizeText(req.body.shortDescription, 320) : existing.short_description,
    description: req.body.description !== undefined ? sanitizeText(req.body.description, 5000) : existing.description,
    price,
    discountPrice,
    stockQuantity: req.body.stockQuantity !== undefined
      ? Math.max(Number.parseInt(req.body.stockQuantity, 10) || 0, 0)
      : existing.stock_quantity,
    brand: req.body.brand !== undefined ? sanitizeText(req.body.brand, 100) : existing.brand,
    isFeatured: req.body.isFeatured !== undefined ? Boolean(req.body.isFeatured) : existing.is_featured,
    isTrending: req.body.isTrending !== undefined ? Boolean(req.body.isTrending) : existing.is_trending,
    isNewArrival: req.body.isNewArrival !== undefined ? Boolean(req.body.isNewArrival) : existing.is_new_arrival,
    isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : existing.is_active,
    images,
  });

  res.json({ success: true, message: 'Product updated.', data: { product } });
});

const uploadImage = asyncHandler(async (req, res) => {
  const productId = parsePositiveInt(req.params.id);
  if (!productId) throw new AppError('Invalid product ID.', 400);
  if (!req.file) throw new AppError('Please attach an image file.', 400);

  const product = await productModel.findByIdOrSlug(productId, { includeInactive: true });
  if (!product) throw new AppError('Product not found.', 404);

  const imageUrl = `/uploads/${req.file.filename}`;
  const isPrimary = req.body.isPrimary === 'true' || req.body.isPrimary === '1';
  const image = await productModel.addImage(productId, imageUrl, product.name, isPrimary);
  res.status(201).json({ success: true, message: 'Image uploaded.', data: { image } });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new AppError('Invalid product ID.', 400);
  const removed = await productModel.remove(id);
  if (!removed) throw new AppError('Product not found.', 404);
  res.json({ success: true, message: 'Product deleted.' });
});

// Categories
const listCategories = asyncHandler(async (_req, res) => {
  const categories = await categoryModel.listAll({ includeInactive: true });
  res.json({ success: true, data: { categories } });
});

const createCategory = asyncHandler(async (req, res) => {
  const name = sanitizeText(req.body.name, 100);
  if (!name) throw new AppError('Category name is required.', 400);
  const slug = sanitizeText(req.body.slug, 120) || slugify(name);
  const category = await categoryModel.create({
    name,
    slug,
    description: sanitizeText(req.body.description, 500) || null,
    imageUrl: sanitizeText(req.body.imageUrl || req.body.image_url, 500) || null,
    isActive: req.body.isActive !== false,
  });
  res.status(201).json({ success: true, message: 'Category created.', data: { category } });
});

const updateCategory = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new AppError('Invalid category ID.', 400);
  const existing = await categoryModel.findByIdOrSlug(id);
  if (!existing) throw new AppError('Category not found.', 404);
  const name = sanitizeText(req.body.name, 100) || existing.name;
  const category = await categoryModel.update(id, {
    name,
    slug: sanitizeText(req.body.slug, 120) || existing.slug,
    description: req.body.description !== undefined ? sanitizeText(req.body.description, 500) : existing.description,
    imageUrl: req.body.imageUrl !== undefined ? sanitizeText(req.body.imageUrl, 500) : existing.image_url,
    isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : Boolean(existing.is_active),
  });
  res.json({ success: true, message: 'Category updated.', data: { category } });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new AppError('Invalid category ID.', 400);
  const removed = await categoryModel.remove(id);
  if (!removed) throw new AppError('Category not found.', 404);
  res.json({ success: true, message: 'Category deleted.' });
});

// Orders
const listOrders = asyncHandler(async (req, res) => {
  const data = await orderModel.listAll({
    status: sanitizeText(req.query.status, 30),
    search: sanitizeText(req.query.search, 120),
    limit: parsePositiveInt(req.query.limit, 50),
    offset: 0,
  });
  res.json({ success: true, data });
});

const getOrder = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new AppError('Invalid order ID.', 400);
  const order = await orderModel.findById(id);
  if (!order) throw new AppError('Order not found.', 404);
  res.json({ success: true, data: { order } });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  const orderStatus = sanitizeText(req.body.orderStatus, 30);
  const paymentStatus = req.body.paymentStatus ? sanitizeText(req.body.paymentStatus, 30) : null;

  if (!id) throw new AppError('Invalid order ID.', 400);
  if (!VALID_ORDER_STATUSES.includes(orderStatus)) {
    throw new AppError(`Invalid order status. Allowed: ${VALID_ORDER_STATUSES.join(', ')}`, 400);
  }
  if (paymentStatus && !VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
    throw new AppError(`Invalid payment status. Allowed: ${VALID_PAYMENT_STATUSES.join(', ')}`, 400);
  }

  const existing = await orderModel.findById(id);
  if (!existing) throw new AppError('Order not found.', 404);

  const order = await orderModel.updateStatus(id, orderStatus, paymentStatus);
  res.json({ success: true, message: 'Order status updated.', data: { order } });
});

// Users
const listUsers = asyncHandler(async (req, res) => {
  const data = await userModel.listAll({
    search: sanitizeText(req.query.search, 120),
    limit: parsePositiveInt(req.query.limit, 50),
    offset: 0,
  });
  res.json({ success: true, data });
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new AppError('Invalid user ID.', 400);
  const isActive = Boolean(req.body.isActive);
  const user = await userModel.setActiveStatus(id, isActive);
  if (!user) throw new AppError('User not found.', 404);
  res.json({ success: true, message: `User ${isActive ? 'activated' : 'deactivated'}.`, data: { user } });
});

// Coupons
const listCoupons = asyncHandler(async (_req, res) => {
  const coupons = await couponModel.listAll();
  res.json({ success: true, data: { coupons } });
});

const createCoupon = asyncHandler(async (req, res) => {
  const code = sanitizeText(req.body.code, 40).toUpperCase();
  const discountType = req.body.discountType === 'fixed' ? 'fixed' : 'percentage';
  const discountValue = parseNonNegativeNumber(req.body.discountValue);
  if (!code || discountValue === null || discountValue <= 0) {
    throw new AppError('Valid coupon code and positive discount value are required.', 400);
  }
  const coupon = await couponModel.create({
    code,
    description: sanitizeText(req.body.description, 255),
    discountType,
    discountValue,
    minOrderAmount: parseNonNegativeNumber(req.body.minOrderAmount, 0),
    maxDiscountAmount: req.body.maxDiscountAmount ? parseNonNegativeNumber(req.body.maxDiscountAmount) : null,
    usageLimit: req.body.usageLimit ? parsePositiveInt(req.body.usageLimit) : null,
    expiresAt: req.body.expiresAt || null,
    isActive: req.body.isActive !== false,
  });
  res.status(201).json({ success: true, message: 'Coupon created.', data: { coupon } });
});

const deleteCoupon = asyncHandler(async (req, res) => {
  const id = parsePositiveInt(req.params.id);
  if (!id) throw new AppError('Invalid coupon ID.', 400);
  await couponModel.remove(id);
  res.json({ success: true, message: 'Coupon deleted.' });
});

module.exports = {
  stats,
  listProducts,
  createProduct,
  updateProduct,
  uploadImage,
  deleteProduct,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listOrders,
  getOrder,
  updateOrderStatus,
  listUsers,
  toggleUserStatus,
  listCoupons,
  createCoupon,
  deleteCoupon,
};
