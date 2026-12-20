const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const categoryModel = require('../models/categoryModel');

const list = asyncHandler(async (_req, res) => {
  const categories = await categoryModel.listAll();
  res.json({ success: true, data: { categories } });
});

const getOne = asyncHandler(async (req, res) => {
  const category = await categoryModel.findByIdOrSlug(req.params.idOrSlug);
  if (!category || !category.is_active) {
    throw new AppError('Category not found.', 404);
  }
  res.json({ success: true, data: { category } });
});

module.exports = { list, getOne };
