const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const productController = require('../controllers/productController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

router.get('/dashboard', authenticate, authorizeAdmin, adminController.getDashboard);
router.get('/orders', authenticate, authorizeAdmin, adminController.getAllOrders);
router.put('/orders/:id/status', authenticate, authorizeAdmin, adminController.updateOrderStatus);
router.get('/categories', authenticate, authorizeAdmin, adminController.getCategories);
router.post('/categories', authenticate, authorizeAdmin, adminController.createCategory);

module.exports = router;