const { pool } = require('../config/db');

async function findByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT id, full_name, email, password_hash, phone, avatar_url, is_active, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, full_name, email, phone, avatar_url, is_active, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

async function findByIdWithPassword(id) {
  const [rows] = await pool.execute(
    'SELECT id, full_name, email, password_hash, phone, avatar_url, is_active FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

async function create({ fullName, email, passwordHash, phone = null }) {
  const [result] = await pool.execute(
    'INSERT INTO users (full_name, email, password_hash, phone) VALUES (?, ?, ?, ?)',
    [fullName, email, passwordHash, phone]
  );
  return findById(result.insertId);
}

async function updateProfile(id, { fullName, phone, avatarUrl }) {
  await pool.execute(
    'UPDATE users SET full_name = ?, phone = ?, avatar_url = ? WHERE id = ?',
    [fullName, phone, avatarUrl, id]
  );
  return findById(id);
}

async function updatePassword(id, passwordHash) {
  await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
}

async function listAll({ search = '', limit = 50, offset = 0 } = {}) {
  const params = [];
  let where = '';
  if (search) {
    where = 'WHERE u.full_name LIKE ? OR u.email LIKE ?';
    const like = `%${search}%`;
    params.push(like, like);
  }
  const [rows] = await pool.execute(
    `SELECT u.id, u.full_name, u.email, u.phone, u.is_active, u.created_at,
            COUNT(o.id) AS order_count,
            COALESCE(SUM(CASE WHEN o.order_status != 'cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     ${where}
     GROUP BY u.id
     ORDER BY u.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, Number(limit), Number(offset)]
  );
  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM users u ${where}`,
    params
  );
  return { users: rows, total };
}

async function setActiveStatus(id, isActive) {
  await pool.execute('UPDATE users SET is_active = ? WHERE id = ?', [isActive ? 1 : 0, id]);
  return findById(id);
}

module.exports = {
  findByEmail,
  findById,
  findByIdWithPassword,
  create,
  updateProfile,
  updatePassword,
  listAll,
  setActiveStatus,
};
