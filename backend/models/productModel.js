const { pool } = require('../config/db');

const SORT_MAP = {
  newest: 'p.created_at DESC',
  price_asc: 'COALESCE(p.discount_price, p.price) ASC',
  price_desc: 'COALESCE(p.discount_price, p.price) DESC',
  popular: 'p.sold_count DESC, p.rating_avg DESC',
  rating: 'p.rating_avg DESC, p.rating_count DESC',
  discount: 'CASE WHEN p.discount_price IS NOT NULL THEN ((p.price - p.discount_price) / p.price) ELSE 0 END DESC',
};

const PRODUCT_BASE_SELECT = `
  SELECT p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
         p.name, p.slug, p.sku, p.short_description, p.description,
         p.price, p.discount_price, p.stock_quantity, p.brand,
         p.is_featured, p.is_trending, p.is_new_arrival, p.is_active,
         p.rating_avg, p.rating_count, p.sold_count, p.created_at, p.updated_at,
         (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC LIMIT 1) AS primary_image
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

function decorateProduct(row) {
  if (!row) return null;
  const price = Number(row.price);
  const discountPrice = row.discount_price !== null ? Number(row.discount_price) : null;
  const effectivePrice = discountPrice !== null && discountPrice < price ? discountPrice : price;
  const discountPercent = discountPrice !== null && discountPrice < price
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;
  return {
    ...row,
    price,
    discount_price: discountPrice,
    effective_price: effectivePrice,
    discount_percent: discountPercent,
    stock_quantity: Number(row.stock_quantity),
    rating_avg: Number(row.rating_avg),
    rating_count: Number(row.rating_count),
    sold_count: Number(row.sold_count),
    is_featured: Boolean(row.is_featured),
    is_trending: Boolean(row.is_trending),
    is_new_arrival: Boolean(row.is_new_arrival),
    is_active: Boolean(row.is_active),
  };
}

async function listProducts({
  search = '',
  category = '',
  minPrice = null,
  maxPrice = null,
  sort = 'newest',
  featured = null,
  trending = null,
  newArrival = null,
  inStock = null,
  onSale = null,
  includeInactive = false,
  page = 1,
  limit = 12,
} = {}) {
  const conditions = [];
  const params = [];

  if (!includeInactive) {
    conditions.push('p.is_active = 1');
    conditions.push('c.is_active = 1');
  }

  if (search) {
    conditions.push('(p.name LIKE ? OR p.short_description LIKE ? OR p.brand LIKE ? OR c.name LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }

  if (category) {
    if (/^\d+$/.test(String(category))) {
      conditions.push('p.category_id = ?');
      params.push(Number(category));
    } else {
      conditions.push('c.slug = ?');
      params.push(String(category));
    }
  }

  if (minPrice !== null && Number.isFinite(Number(minPrice))) {
    conditions.push('COALESCE(p.discount_price, p.price) >= ?');
    params.push(Number(minPrice));
  }

  if (maxPrice !== null && Number.isFinite(Number(maxPrice))) {
    conditions.push('COALESCE(p.discount_price, p.price) <= ?');
    params.push(Number(maxPrice));
  }

  if (featured) conditions.push('p.is_featured = 1');
  if (trending) conditions.push('p.is_trending = 1');
  if (newArrival) conditions.push('p.is_new_arrival = 1');
  if (inStock) conditions.push('p.stock_quantity > 0');
  if (onSale) conditions.push('p.discount_price IS NOT NULL AND p.discount_price < p.price');

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy = SORT_MAP[sort] || SORT_MAP.newest;
  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [rows] = await pool.execute(
    `${PRODUCT_BASE_SELECT} ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const [[{ total }]] = await pool.execute(
    `SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id = p.category_id ${whereClause}`,
    params
  );

  return {
    products: rows.map(decorateProduct),
    pagination: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(Math.ceil(total / safeLimit), 1),
    },
  };
}

async function getSuggestions(query, limit = 6) {
  if (!query || query.trim().length < 2) return [];
  const like = `%${query.trim()}%`;
  const [rows] = await pool.execute(
    `SELECT p.id, p.name, p.slug, p.price, p.discount_price, c.name AS category_name,
            (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS primary_image
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE p.is_active = 1 AND (p.name LIKE ? OR p.brand LIKE ? OR c.name LIKE ?)
     ORDER BY p.sold_count DESC
     LIMIT ?`,
    [like, like, like, Number(limit)]
  );
  return rows.map((r) => ({
    ...r,
    price: Number(r.price),
    discount_price: r.discount_price !== null ? Number(r.discount_price) : null,
  }));
}

async function findByIdOrSlug(value, { includeInactive = false } = {}) {
  const isId = /^\d+$/.test(String(value));
  const activeFilter = includeInactive ? '' : 'AND p.is_active = 1';
  const [rows] = await pool.execute(
    `${PRODUCT_BASE_SELECT} WHERE ${isId ? 'p.id = ?' : 'p.slug = ?'} ${activeFilter} LIMIT 1`,
    [isId ? Number(value) : String(value)]
  );
  if (!rows.length) return null;

  const product = decorateProduct(rows[0]);
  const [images] = await pool.execute(
    'SELECT id, image_url, alt_text, is_primary, sort_order FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC, id ASC',
    [product.id]
  );
  product.images = images;
  return product;
}

async function getRelated(productId, categoryId, limit = 4) {
  const [rows] = await pool.execute(
    `${PRODUCT_BASE_SELECT}
     WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
     ORDER BY p.sold_count DESC, p.rating_avg DESC
     LIMIT ?`,
    [categoryId, productId, Number(limit)]
  );
  return rows.map(decorateProduct);
}

async function create(data) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.execute(
      `INSERT INTO products
       (category_id, name, slug, sku, short_description, description, price, discount_price,
        stock_quantity, brand, is_featured, is_trending, is_new_arrival, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.categoryId,
        data.name,
        data.slug,
        data.sku,
        data.shortDescription || null,
        data.description || null,
        data.price,
        data.discountPrice,
        data.stockQuantity,
        data.brand || null,
        data.isFeatured ? 1 : 0,
        data.isTrending ? 1 : 0,
        data.isNewArrival ? 1 : 0,
        data.isActive !== false ? 1 : 0,
      ]
    );
    const productId = result.insertId;

    if (Array.isArray(data.images) && data.images.length) {
      for (let i = 0; i < data.images.length; i += 1) {
        const imgUrl = typeof data.images[i] === 'string' ? data.images[i] : data.images[i].url;
        if (!imgUrl) continue;
        await conn.execute(
          'INSERT INTO product_images (product_id, image_url, alt_text, is_primary, sort_order) VALUES (?, ?, ?, ?, ?)',
          [productId, imgUrl, data.name, i === 0 ? 1 : 0, i]
        );
      }
    }

    await conn.commit();
    return findByIdOrSlug(productId, { includeInactive: true });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function update(id, data) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(
      `UPDATE products
       SET category_id = ?, name = ?, slug = ?, sku = ?, short_description = ?, description = ?,
           price = ?, discount_price = ?, stock_quantity = ?, brand = ?,
           is_featured = ?, is_trending = ?, is_new_arrival = ?, is_active = ?
       WHERE id = ?`,
      [
        data.categoryId,
        data.name,
        data.slug,
        data.sku,
        data.shortDescription || null,
        data.description || null,
        data.price,
        data.discountPrice,
        data.stockQuantity,
        data.brand || null,
        data.isFeatured ? 1 : 0,
        data.isTrending ? 1 : 0,
        data.isNewArrival ? 1 : 0,
        data.isActive !== false ? 1 : 0,
        id,
      ]
    );

    if (Array.isArray(data.images) && data.images.length) {
      await conn.execute('DELETE FROM product_images WHERE product_id = ?', [id]);
      for (let i = 0; i < data.images.length; i += 1) {
        const imgUrl = typeof data.images[i] === 'string' ? data.images[i] : data.images[i].url;
        if (!imgUrl) continue;
        await conn.execute(
          'INSERT INTO product_images (product_id, image_url, alt_text, is_primary, sort_order) VALUES (?, ?, ?, ?, ?)',
          [id, imgUrl, data.name, i === 0 ? 1 : 0, i]
        );
      }
    }

    await conn.commit();
    return findByIdOrSlug(id, { includeInactive: true });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function addImage(productId, imageUrl, altText = '', isPrimary = false) {
  if (isPrimary) {
    await pool.execute('UPDATE product_images SET is_primary = 0 WHERE product_id = ?', [productId]);
  }
  const [[{ nextOrder }]] = await pool.execute(
    'SELECT COALESCE(MAX(sort_order) + 1, 0) AS nextOrder FROM product_images WHERE product_id = ?',
    [productId]
  );
  const [result] = await pool.execute(
    'INSERT INTO product_images (product_id, image_url, alt_text, is_primary, sort_order) VALUES (?, ?, ?, ?, ?)',
    [productId, imageUrl, altText, isPrimary ? 1 : 0, nextOrder]
  );
  return { id: result.insertId, image_url: imageUrl, alt_text: altText, is_primary: isPrimary, sort_order: nextOrder };
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function recalculateRating(productId, executor = pool) {
  await executor.execute(
    `UPDATE products p
     SET rating_avg = COALESCE((SELECT ROUND(AVG(r.rating), 2) FROM reviews r WHERE r.product_id = p.id), 0),
         rating_count = (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id)
     WHERE p.id = ?`,
    [productId]
  );
}

module.exports = {
  listProducts,
  getSuggestions,
  findByIdOrSlug,
  getRelated,
  create,
  update,
  addImage,
  remove,
  recalculateRating,
  decorateProduct,
};
