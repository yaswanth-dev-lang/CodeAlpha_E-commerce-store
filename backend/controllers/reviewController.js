const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const reviewModel = require('../models/reviewModel');
const productModel = require('../models/productModel');
const { parsePositiveInt, sanitizeText } = require('../utils/validators');

const listByProduct = asyncHandler(async (req, res) => {
  const productId = parsePositiveInt(req.params.productId);
  if (!productId) throw new AppError('Valid productId is required.', 400);
  const reviews = await reviewModel.listByProduct(productId);
  res.json({ success: true, data: { reviews } });
});

const upsert = asyncHandler(async (req, res) => {
  const productId = parsePositiveInt(req.params.productId);
  const rating = parsePositiveInt(req.body.rating);
  const title = sanitizeText(req.body.title, 140);
  const comment = sanitizeText(req.body.comment, 1500);

  if (!productId) throw new AppError('Valid productId is required.', 400);
  if (!rating || rating < 1 || rating > 5) {
    throw new AppError('Rating must be between 1 and 5.', 400);
  }
  if (!comment || comment.length < 5) {
    throw new AppError('Please write a review comment (at least 5 characters).', 400);
  }

  const product = await productModel.findByIdOrSlug(productId);
  if (!product) throw new AppError('Product not found.', 404);

  await reviewModel.upsert({ productId, userId: req.user.id, rating, title, comment });
  await productModel.recalculateRating(productId);

  const reviews = await reviewModel.listByProduct(productId);
  const updatedProduct = await productModel.findByIdOrSlug(productId);
  res.status(201).json({
    success: true,
    message: 'Thank you for your review!',
    data: { reviews, rating_avg: updatedProduct.rating_avg, rating_count: updatedProduct.rating_count },
  });
});

const remove = asyncHandler(async (req, res) => {
  const reviewId = parsePositiveInt(req.params.id);
  if (!reviewId) throw new AppError('Invalid review ID.', 400);
  const review = await reviewModel.findById(reviewId);
  if (!review) throw new AppError('Review not found.', 404);
  if (review.user_id !== req.user.id) {
    throw new AppError('You can only delete your own reviews.', 403);
  }

  await reviewModel.remove(reviewId);
  await productModel.recalculateRating(review.product_id);
  res.json({ success: true, message: 'Review deleted.' });
});

module.exports = { listByProduct, upsert, remove };
