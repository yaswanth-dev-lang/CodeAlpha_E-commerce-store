const { pool } = require('../config/db');

async function findByCode(code, executor = pool) {
  const [rows] = await executor.execute(
    'SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) LIMIT 1',
    [String(code || '').trim()]
  );
  return rows[0] || null;
}

async function listAll() {
  const [rows] = await pool.execute('SELECT * FROM coupons ORDER BY created_at DESC');
  return rows;
}

async function create(data) {
  const [result] = await pool.execute(
    `INSERT INTO coupons
     (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, expires_at, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.code.toUpperCase(),
      data.description || null,
      data.discountType,
      data.discountValue,
      data.minOrderAmount || 0,
      data.maxDiscountAmount || null,
      data.usageLimit || null,
      data.expiresAt || null,
      data.isActive !== false ? 1 : 0,
    ]
  );
  const [rows] = await pool.execute('SELECT * FROM coupons WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM coupons WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { findByCode, listAll, create, remove };
