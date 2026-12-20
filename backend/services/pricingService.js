const env = require('../config/env');
const AppError = require('../utils/AppError');
const couponModel = require('../models/couponModel');

function calculateDeliveryCharge(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= env.pricing.freeShippingThreshold ? 0 : env.pricing.flatDeliveryCharge;
}

async function evaluateCoupon(code, subtotal, executor) {
  if (!code) return { coupon: null, discountAmount: 0 };
  const coupon = await couponModel.findByCode(code, executor);
  if (!coupon || !coupon.is_active) {
    throw new AppError('Invalid or inactive coupon code.', 400);
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    throw new AppError('This coupon code has expired.', 400);
  }
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
    throw new AppError('This coupon has reached its usage limit.', 400);
  }
  if (subtotal < Number(coupon.min_order_amount)) {
    throw new AppError(
      `Minimum order amount of $${Number(coupon.min_order_amount).toFixed(2)} is required for coupon ${coupon.code}.`,
      400
    );
  }

  let discount = 0;
  if (coupon.discount_type === 'percentage') {
    discount = (subtotal * Number(coupon.discount_value)) / 100;
    if (coupon.max_discount_amount !== null) {
      discount = Math.min(discount, Number(coupon.max_discount_amount));
    }
  } else {
    discount = Number(coupon.discount_value);
  }

  discount = Math.min(Math.round(discount * 100) / 100, subtotal);
  return { coupon, discountAmount: discount };
}

function summarizeCart(items, discountAmount = 0) {
  const subtotal = Math.round(
    items.reduce((sum, item) => sum + Number(item.line_total || item.unit_price * item.quantity), 0) * 100
  ) / 100;
  const safeDiscount = Math.min(Math.max(Number(discountAmount) || 0, 0), subtotal);
  const deliveryCharge = calculateDeliveryCharge(subtotal - safeDiscount);
  const totalAmount = Math.round((subtotal - safeDiscount + deliveryCharge) * 100) / 100;
  const itemCount = items.reduce((sum, item) => sum + Number(item.quantity), 0);

  return {
    itemCount,
    subtotal,
    discountAmount: safeDiscount,
    deliveryCharge,
    freeShippingThreshold: env.pricing.freeShippingThreshold,
    totalAmount,
  };
}

module.exports = { calculateDeliveryCharge, evaluateCoupon, summarizeCart };
