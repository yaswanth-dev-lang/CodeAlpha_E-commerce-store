const { pool } = require('../config/db');

async function findByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT id, full_name, email, password_hash, role, is_active FROM admins WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

async function getDashboardStats() {
  const [[customers]] = await pool.execute('SELECT COUNT(*) AS total FROM users');
  const [[products]] = await pool.execute('SELECT COUNT(*) AS total, SUM(CASE WHEN stock_quantity <= 10 THEN 1 ELSE 0 END) AS low_stock FROM products');
  const [[orders]] = await pool.execute(
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN order_status = 'pending' THEN 1 ELSE 0 END) AS pending_orders,
            COALESCE(SUM(CASE WHEN order_status != 'cancelled' THEN total_amount ELSE 0 END), 0) AS total_revenue
     FROM orders`
  );
  const [[categories]] = await pool.execute('SELECT COUNT(*) AS total FROM categories');

  const [recentOrders] = await pool.execute(
    `SELECT o.id, o.order_number, o.shipping_full_name, o.total_amount, o.order_status, o.payment_status, o.created_at
     FROM orders o
     ORDER BY o.created_at DESC
     LIMIT 6`
  );

  const [lowStockProducts] = await pool.execute(
    `SELECT p.id, p.name, p.sku, p.stock_quantity, p.price, p.discount_price,
            (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1) AS primary_image
     FROM products p
     WHERE p.stock_quantity <= 10
     ORDER BY p.stock_quantity ASC
     LIMIT 6`
  );

  return {
    totalCustomers: customers.total || 0,
    totalProducts: products.total || 0,
    lowStockCount: Number(products.low_stock) || 0,
    totalCategories: categories.total || 0,
    totalOrders: orders.total || 0,
    pendingOrders: Number(orders.pending_orders) || 0,
    totalRevenue: Number(orders.total_revenue) || 0,
    recentOrders,
    lowStockProducts,
  };
}

module.exports = { findByEmail, getDashboardStats };
