const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const cartModel = require('../models/cartModel');
const orderModel = require('../models/orderModel');
const { evaluateCoupon, calculateDeliveryCharge } = require('./pricingService');
const { generateOrderNumber } = require('../utils/validators');

async function placeOrder(userId, payload) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const { items } = await cartModel.getCartItems(userId, conn);
    if (!items.length) {
      throw new AppError('Your shopping cart is empty.', 400);
    }

    // Lock and validate each product row to prevent overselling
    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const [rows] = await conn.execute(
        `SELECT p.id, p.name, p.price, p.discount_price, p.stock_quantity, p.is_active,
                (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS image_url
         FROM products p
         WHERE p.id = ?
         FOR UPDATE`,
        [item.product_id]
      );

      if (!rows.length || !rows[0].is_active) {
        throw new AppError(`"${item.name}" is no longer available.`, 400);
      }

      const product = rows[0];
      if (item.quantity > product.stock_quantity) {
        throw new AppError(
          `Only ${product.stock_quantity} unit(s) of "${product.name}" are currently in stock.`,
          400
        );
      }

      const price = Number(product.price);
      const discountPrice = product.discount_price !== null ? Number(product.discount_price) : null;
      const unitPrice = discountPrice !== null && discountPrice < price ? discountPrice : price;
      const lineTotal = Math.round(unitPrice * item.quantity * 100) / 100;
      subtotal += lineTotal;

      verifiedItems.push({
        productId: product.id,
        productName: product.name,
        productImage: product.image_url || null,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
      });
    }

    subtotal = Math.round(subtotal * 100) / 100;

    let appliedCoupon = null;
    let discountAmount = 0;
    if (payload.couponCode) {
      const result = await evaluateCoupon(payload.couponCode, subtotal, conn);
      appliedCoupon = result.coupon;
      discountAmount = result.discountAmount;
    }

    const deliveryCharge = calculateDeliveryCharge(subtotal - discountAmount);
    const totalAmount = Math.round((subtotal - discountAmount + deliveryCharge) * 100) / 100;

    const paymentMethod = payload.paymentMethod === 'simulated_card' ? 'simulated_card' : 'cod';
    const paymentStatus = paymentMethod === 'simulated_card' ? 'paid' : 'pending';
    const orderStatus = paymentMethod === 'simulated_card' ? 'confirmed' : 'pending';
    const orderNumber = generateOrderNumber();

    const [orderResult] = await conn.execute(
      `INSERT INTO orders
       (order_number, user_id, shipping_full_name, shipping_phone, shipping_email,
        shipping_street, shipping_city, shipping_state, shipping_postal_code, shipping_country,
        payment_method, payment_status, order_status, subtotal, discount_amount,
        delivery_charge, total_amount, coupon_code, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderNumber,
        userId,
        payload.fullName,
        payload.phone,
        payload.email,
        payload.streetAddress,
        payload.city,
        payload.state,
        payload.postalCode,
        payload.country || 'United States',
        paymentMethod,
        paymentStatus,
        orderStatus,
        subtotal,
        discountAmount,
        deliveryCharge,
        totalAmount,
        appliedCoupon ? appliedCoupon.code : null,
        payload.notes || null,
      ]
    );

    const orderId = orderResult.insertId;

    for (const line of verifiedItems) {
      await conn.execute(
        `INSERT INTO order_items
         (order_id, product_id, product_name, product_image, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderId, line.productId, line.productName, line.productImage, line.unitPrice, line.quantity, line.lineTotal]
      );

      await conn.execute(
        'UPDATE products SET stock_quantity = stock_quantity - ?, sold_count = sold_count + ? WHERE id = ?',
        [line.quantity, line.quantity, line.productId]
      );
    }

    if (appliedCoupon) {
      await conn.execute(
        'UPDATE coupons SET used_count = used_count + 1 WHERE id = ?',
        [appliedCoupon.id]
      );
    }

    await cartModel.clearCart(userId, conn);
    await conn.commit();

    return orderModel.findById(orderId, userId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { placeOrder };
