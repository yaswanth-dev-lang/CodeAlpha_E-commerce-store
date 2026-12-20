const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const productModel = require('../models/productModel');
const { sanitizeText, parsePositiveInt } = require('../utils/validators');

const list = asyncHandler(async (req, res) => {
  const result = await productModel.listProducts({
    search: sanitizeText(req.query.search, 120),
    category: sanitizeText(req.query.category, 120),
    minPrice: req.query.minPrice !== undefined && req.query.minPrice !== '' ? Number(req.query.minPrice) : null,
    maxPrice: req.query.maxPrice !== undefined && req.query.maxPrice !== '' ? Number(req.query.maxPrice) : null,
    sort: sanitizeText(req.query.sort, 30) || 'newest',
    featured: req.query.featured === 'true' || req.query.featured === '1',
    trending: req.query.trending === 'true' || req.query.trending === '1',
    newArrival: req.query.newArrival === 'true' || req.query.newArrival === '1',
    inStock: req.query.inStock === 'true' || req.query.inStock === '1',
    onSale: req.query.onSale === 'true' || req.query.onSale === '1',
    page: parsePositiveInt(req.query.page, 1),
    limit: parsePositiveInt(req.query.limit, 12),
  });
  res.json({ success: true, data: result });
});

const suggestions = asyncHandler(async (req, res) => {
  const q = sanitizeText(req.query.q, 80);
  const items = await productModel.getSuggestions(q, 6);
  res.json({ success: true, data: { suggestions: items } });
});

const featured = asyncHandler(async (_req, res) => {
  const result = await productModel.listProducts({ featured: true, sort: 'popular', limit: 8 });
  res.json({ success: true, data: { products: result.products } });
});

const trending = asyncHandler(async (_req, res) => {
  const result = await productModel.listProducts({ trending: true, sort: 'popular', limit: 8 });
  res.json({ success: true, data: { products: result.products } });
});

const newArrivals = asyncHandler(async (_req, res) => {
  const result = await productModel.listProducts({ newArrival: true, sort: 'newest', limit: 8 });
  res.json({ success: true, data: { products: result.products } });
});

const getOne = asyncHandler(async (req, res) => {
  const product = await productModel.findByIdOrSlug(req.params.idOrSlug);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  res.json({ success: true, data: { product } });
});

const related = asyncHandler(async (req, res) => {
  const product = await productModel.findByIdOrSlug(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  const products = await productModel.getRelated(product.id, product.category_id, 4);
  res.json({ success: true, data: { products } });
});

module.exports = { list, suggestions, featured, trending, newArrivals, getOne, related };
