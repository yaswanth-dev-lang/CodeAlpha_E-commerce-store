const { pool } = require('../config/db');

async function listByProduct(productId) {
  const [rows] = await pool.execute(
    `SELECT r.id, r.product_id, r.user_id, r.rating, r.title, r.comment, r.created_at, r.updated_at,
            u.full_name AS user_name
     FROM reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ?
     ORDER BY r.created_at DESC`,
    [productId]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM reviews WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function upsert({ productId, userId, rating, title, comment }) {
  await pool.execute(
    `INSERT INTO reviews (product_id, user_id, rating, title, comment)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating), title = VALUES(title), comment = VALUES(comment)`,
    [productId, userId, rating, title || null, comment || null]
  );
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM reviews WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { listByProduct, findById, upsert, remove };
