const { pool } = require('../config/db');

async function getOrCreateCart(userId, executor = pool) {
  const [rows] = await executor.execute('SELECT id FROM carts WHERE user_id = ? LIMIT 1', [userId]);
  if (rows.length) return rows[0].id;
  const [result] = await executor.execute('INSERT INTO carts (user_id) VALUES (?)', [userId]);
  return result.insertId;
}

async function getCartItems(userId, executor = pool) {
  const cartId = await getOrCreateCart(userId, executor);
  const [rows] = await executor.execute(
    `SELECT ci.id AS cart_item_id, ci.product_id, ci.quantity,
            p.name, p.slug, p.price, p.discount_price, p.stock_quantity, p.brand, p.is_active,
            c.name AS category_name,
            (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS image_url
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     JOIN categories c ON c.id = p.category_id
     WHERE ci.cart_id = ?
     ORDER BY ci.created_at DESC`,
    [cartId]
  );
  return {
    cartId,
    items: rows.map((r) => {
      const price = Number(r.price);
      const discountPrice = r.discount_price !== null ? Number(r.discount_price) : null;
      const unitPrice = discountPrice !== null && discountPrice < price ? discountPrice : price;
      return {
        ...r,
        price,
        discount_price: discountPrice,
        unit_price: unitPrice,
        line_total: Math.round(unitPrice * Number(r.quantity) * 100) / 100,
        stock_quantity: Number(r.stock_quantity),
        quantity: Number(r.quantity),
      };
    }),
  };
}

async function upsertItem(userId, productId, quantity) {
  const cartId = await getOrCreateCart(userId);
  await pool.execute(
    `INSERT INTO cart_items (cart_id, product_id, quantity)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
    [cartId, productId, quantity]
  );
}

async function getItemQuantity(userId, productId) {
  const cartId = await getOrCreateCart(userId);
  const [rows] = await pool.execute(
    'SELECT quantity FROM cart_items WHERE cart_id = ? AND product_id = ? LIMIT 1',
    [cartId, productId]
  );
  return rows.length ? Number(rows[0].quantity) : 0;
}

async function removeItem(userId, productId) {
  const cartId = await getOrCreateCart(userId);
  const [result] = await pool.execute(
    'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?',
    [cartId, productId]
  );
  return result.affectedRows > 0;
}

async function clearCart(userId, executor = pool) {
  const cartId = await getOrCreateCart(userId, executor);
  await executor.execute('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
}

module.exports = {
  getOrCreateCart,
  getCartItems,
  upsertItem,
  getItemQuantity,
  removeItem,
  clearCart,
};
