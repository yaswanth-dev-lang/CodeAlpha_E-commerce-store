const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');
const { evaluateCoupon, summarizeCart } = require('../services/pricingService');
const { parsePositiveInt, sanitizeText } = require('../utils/validators');

const getCart = asyncHandler(async (req, res) => {
  const { items } = await cartModel.getCartItems(req.user.id);
  const summary = summarizeCart(items, 0);
  res.json({ success: true, data: { items, summary } });
});

const addItem = asyncHandler(async (req, res) => {
  const productId = parsePositiveInt(req.body.productId);
  const quantityToAdd = parsePositiveInt(req.body.quantity, 1);
  if (!productId) throw new AppError('Valid productId is required.', 400);

  const product = await productModel.findByIdOrSlug(productId);
  if (!product) throw new AppError('Product not found.', 404);
  if (product.stock_quantity <= 0) {
    throw new AppError(`"${product.name}" is currently out of stock.`, 400);
  }

  const currentQty = await cartModel.getItemQuantity(req.user.id, productId);
  const nextQty = currentQty + quantityToAdd;

  if (nextQty > product.stock_quantity) {
    throw new AppError(
      `Only ${product.stock_quantity} unit(s) available in stock for "${product.name}".`,
      400
    );
  }

  await cartModel.upsertItem(req.user.id, productId, nextQty);
  const { items } = await cartModel.getCartItems(req.user.id);
  const summary = summarizeCart(items, 0);
  res.status(201).json({ success: true, message: 'Added to cart.', data: { items, summary } });
});

const updateItem = asyncHandler(async (req, res) => {
  const productId = parsePositiveInt(req.params.productId);
  const quantity = Number.parseInt(req.body.quantity, 10);

  if (!productId || !Number.isInteger(quantity)) {
    throw new AppError('Valid productId and quantity are required.', 400);
  }

  if (quantity <= 0) {
    await cartModel.removeItem(req.user.id, productId);
  } else {
    const product = await productModel.findByIdOrSlug(productId);
    if (!product) throw new AppError('Product not found.', 404);
    if (quantity > product.stock_quantity) {
      throw new AppError(`Only ${product.stock_quantity} unit(s) available in stock.`, 400);
    }
    await cartModel.upsertItem(req.user.id, productId, quantity);
  }

  const { items } = await cartModel.getCartItems(req.user.id);
  const summary = summarizeCart(items, 0);
  res.json({ success: true, message: 'Cart updated.', data: { items, summary } });
});

const removeItem = asyncHandler(async (req, res) => {
  const productId = parsePositiveInt(req.params.productId);
  if (!productId) throw new AppError('Valid productId is required.', 400);

  await cartModel.removeItem(req.user.id, productId);
  const { items } = await cartModel.getCartItems(req.user.id);
  const summary = summarizeCart(items, 0);
  res.json({ success: true, message: 'Item removed from cart.', data: { items, summary } });
});

const clear = asyncHandler(async (req, res) => {
  await cartModel.clearCart(req.user.id);
  res.json({ success: true, message: 'Cart cleared.', data: { items: [], summary: summarizeCart([], 0) } });
});

const applyCoupon = asyncHandler(async (req, res) => {
  const code = sanitizeText(req.body.code, 40);
  if (!code) throw new AppError('Please enter a coupon code.', 400);

  const { items } = await cartModel.getCartItems(req.user.id);
  if (!items.length) throw new AppError('Add items to your cart before applying a coupon.', 400);

  const baseSummary = summarizeCart(items, 0);
  const { coupon, discountAmount } = await evaluateCoupon(code, baseSummary.subtotal);
  const summary = summarizeCart(items, discountAmount);

  res.json({
    success: true,
    message: `Coupon ${coupon.code} applied! You saved $${discountAmount.toFixed(2)}.`,
    data: {
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discount_type: coupon.discount_type,
        discount_value: Number(coupon.discount_value),
      },
      summary,
    },
  });
});

module.exports = { getCart, addItem, updateItem, removeItem, clear, applyCoupon };
