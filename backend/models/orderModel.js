const { pool } = require('../config/db');

async function listByUser(userId) {
  const [orders] = await pool.execute(
    `SELECT o.*,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
     FROM orders o
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [userId]
  );
  return orders;
}

async function findById(orderId, userId = null) {
  const params = [orderId];
  let userClause = '';
  if (userId !== null) {
    userClause = 'AND o.user_id = ?';
    params.push(userId);
  }
  const [rows] = await pool.execute(
    `SELECT o.*, u.full_name AS customer_name, u.email AS customer_email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE o.id = ? ${userClause}
     LIMIT 1`,
    params
  );
  if (!rows.length) return null;

  const [items] = await pool.execute(
    'SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC',
    [orderId]
  );
  return { ...rows[0], items };
}

async function listAll({ status = '', search = '', limit = 50, offset = 0 } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('o.order_status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push('(o.order_number LIKE ? OR o.shipping_full_name LIKE ? OR o.shipping_email LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [orders] = await pool.execute(
    `SELECT o.*, u.full_name AS customer_name,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ${where}
     ORDER BY o.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, Number(limit), Number(offset)]
  );

  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM orders o ${where}`,
    params
  );

  return { orders, total };
}

async function updateStatus(orderId, orderStatus, paymentStatus = null) {
  if (paymentStatus) {
    await pool.execute(
      'UPDATE orders SET order_status = ?, payment_status = ? WHERE id = ?',
      [orderStatus, paymentStatus, orderId]
    );
  } else {
    await pool.execute('UPDATE orders SET order_status = ? WHERE id = ?', [orderStatus, orderId]);
  }
  return findById(orderId);
}

module.exports = { listByUser, findById, listAll, updateStatus };
