const { pool } = require('../config/db');

async function listByUser(userId) {
  const [rows] = await pool.execute(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
    [userId]
  );
  return rows.map((r) => ({ ...r, is_default: Boolean(r.is_default) }));
}

async function findById(id, userId) {
  const [rows] = await pool.execute(
    'SELECT * FROM addresses WHERE id = ? AND user_id = ? LIMIT 1',
    [id, userId]
  );
  return rows[0] ? { ...rows[0], is_default: Boolean(rows[0].is_default) } : null;
}

async function create(userId, data) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (data.isDefault) {
      await conn.execute('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [userId]);
    }
    const [result] = await conn.execute(
      `INSERT INTO addresses
       (user_id, label, full_name, phone, street_address, city, state, postal_code, country, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        data.label || 'Home',
        data.fullName,
        data.phone,
        data.streetAddress,
        data.city,
        data.state,
        data.postalCode,
        data.country || 'United States',
        data.isDefault ? 1 : 0,
      ]
    );
    await conn.commit();
    return findById(result.insertId, userId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function update(id, userId, data) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (data.isDefault) {
      await conn.execute('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [userId]);
    }
    await conn.execute(
      `UPDATE addresses
       SET label = ?, full_name = ?, phone = ?, street_address = ?, city = ?, state = ?, postal_code = ?, country = ?, is_default = ?
       WHERE id = ? AND user_id = ?`,
      [
        data.label || 'Home',
        data.fullName,
        data.phone,
        data.streetAddress,
        data.city,
        data.state,
        data.postalCode,
        data.country || 'United States',
        data.isDefault ? 1 : 0,
        id,
        userId,
      ]
    );
    await conn.commit();
    return findById(id, userId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function remove(id, userId) {
  const [result] = await pool.execute('DELETE FROM addresses WHERE id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows > 0;
}

module.exports = { listByUser, findById, create, update, remove };
