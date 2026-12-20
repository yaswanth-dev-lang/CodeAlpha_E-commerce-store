const express = require('express');
const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', productController.list);
router.get('/suggestions', productController.suggestions);
router.get('/featured', productController.featured);
router.get('/trending', productController.trending);
router.get('/new-arrivals', productController.newArrivals);
router.get('/:id/related', productController.related);
router.get('/:productId/reviews', reviewController.listByProduct);
router.post('/:productId/reviews', requireAuth, reviewController.upsert);
router.get('/:idOrSlug', productController.getOne);

module.exports = router;
