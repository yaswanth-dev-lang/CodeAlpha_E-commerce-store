const express = require('express');
const orderController = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.post('/', orderController.create);
router.get('/', orderController.listMine);
router.get('/:id', orderController.getMine);

module.exports = router;
