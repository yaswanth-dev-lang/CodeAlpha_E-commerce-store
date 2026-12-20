const { pool } = require('../config/db');
const { decorateProduct } = require('./productModel');

async function listByUser(userId) {
  const [rows] = await pool.execute(
    `SELECT p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
            p.name, p.slug, p.sku, p.short_description, p.description,
            p.price, p.discount_price, p.stock_quantity, p.brand,
            p.is_featured, p.is_trending, p.is_new_arrival, p.is_active,
            p.rating_avg, p.rating_count, p.sold_count, p.created_at, p.updated_at,
            w.created_at AS wishlisted_at,
            (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS primary_image
     FROM wishlists w
     JOIN products p ON p.id = w.product_id
     JOIN categories c ON c.id = p.category_id
     WHERE w.user_id = ? AND p.is_active = 1
     ORDER BY w.created_at DESC`,
    [userId]
  );
  return rows.map(decorateProduct);
}

async function getProductIds(userId) {
  const [rows] = await pool.execute('SELECT product_id FROM wishlists WHERE user_id = ?', [userId]);
  return rows.map((r) => r.product_id);
}

async function add(userId, productId) {
  await pool.execute(
    'INSERT IGNORE INTO wishlists (user_id, product_id) VALUES (?, ?)',
    [userId, productId]
  );
}

async function remove(userId, productId) {
  await pool.execute('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?', [userId, productId]);
}

module.exports = { listByUser, getProductIds, add, remove };
