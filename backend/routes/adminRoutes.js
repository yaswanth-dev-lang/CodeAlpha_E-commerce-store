const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/adminAuth');
const { uploadProductImage } = require('../middleware/upload');

const router = express.Router();

router.use(requireAdmin);

router.get('/stats', adminController.stats);

router.get('/products', adminController.listProducts);
router.post('/products', adminController.createProduct);
router.put('/products/:id', adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);
router.post('/products/:id/images', uploadProductImage.single('image'), adminController.uploadImage);

router.get('/categories', adminController.listCategories);
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

router.get('/orders', adminController.listOrders);
router.get('/orders/:id', adminController.getOrder);
router.patch('/orders/:id/status', adminController.updateOrderStatus);

router.get('/users', adminController.listUsers);
router.patch('/users/:id/status', adminController.toggleUserStatus);

router.get('/coupons', adminController.listCoupons);
router.post('/coupons', adminController.createCoupon);
router.delete('/coupons/:id', adminController.deleteCoupon);

module.exports = router;
