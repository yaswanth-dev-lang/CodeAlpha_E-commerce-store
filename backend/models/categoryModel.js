const { pool } = require('../config/db');

async function listAll({ includeInactive = false } = {}) {
  const where = includeInactive ? '' : 'WHERE c.is_active = 1';
  const [rows] = await pool.execute(
    `SELECT c.id, c.name, c.slug, c.description, c.image_url, c.is_active, c.created_at, c.updated_at,
            COUNT(CASE WHEN p.is_active = 1 THEN 1 END) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     ${where}
     GROUP BY c.id
     ORDER BY c.name ASC`
  );
  return rows;
}

async function findByIdOrSlug(value) {
  const isId = /^\d+$/.test(String(value));
  const [rows] = await pool.execute(
    `SELECT id, name, slug, description, image_url, is_active, created_at, updated_at
     FROM categories
     WHERE ${isId ? 'id = ?' : 'slug = ?'} LIMIT 1`,
    [isId ? Number(value) : String(value)]
  );
  return rows[0] || null;
}

async function create({ name, slug, description = null, imageUrl = null, isActive = 1 }) {
  const [result] = await pool.execute(
    'INSERT INTO categories (name, slug, description, image_url, is_active) VALUES (?, ?, ?, ?, ?)',
    [name, slug, description, imageUrl, isActive ? 1 : 0]
  );
  return findByIdOrSlug(result.insertId);
}

async function update(id, { name, slug, description, imageUrl, isActive }) {
  await pool.execute(
    'UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ?, is_active = ? WHERE id = ?',
    [name, slug, description, imageUrl, isActive ? 1 : 0, id]
  );
  return findByIdOrSlug(id);
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = { listAll, findByIdOrSlug, create, update, remove };
