const express = require('express');
const categoryController = require('../controllers/categoryController');

const router = express.Router();

router.get('/', categoryController.list);
router.get('/:idOrSlug', categoryController.getOne);

module.exports = router;
