const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  updateOrderStatus,
  getDashboardStats,
  trackOrderPublic
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

// Public tracking
router.get('/track/:trackingId', trackOrderPublic);

// Protected routes (Seller/Admin)
router.route('/')
  .post(protect, createOrder)
  .get(protect, getOrders);

router.get('/stats', protect, getDashboardStats);

router.route('/:id')
  .get(protect, getOrderById)
  .put(protect, updateOrder)
  .delete(protect, deleteOrder);

router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;
