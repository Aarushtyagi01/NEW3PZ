const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Pizza = require('../models/Pizza');
const { isAuthenticatedUser, authorizeRoles } = require('../middlewares/auth');
const catchAsyncErrors = require('../middlewares/catchAsyncErrors');
const sendEmail = require('../utils/sendEmail');

// Create new order => /api/order/new
router.post('/new', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  const {
    orderItems,
    shippingInfo,
    paymentInfo,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice
  } = req.body;

  try {
    // Update stock for each ingredient
    for (let item of orderItems) {
      const pizza = await Pizza.findOne({ name: item.name, category: item.category });
      if (pizza) {
        pizza.stock -= item.quantity;
        if (pizza.stock < 0) {
          return res.status(400).json({
            message: `${item.name} is out of stock`
          });
        }
        await pizza.save();
        
        // Check if stock is low and send email notification
        if (pizza.isLowStock()) {
          try {
            await sendEmail({
              email: process.env.ADMIN_EMAIL || 'admin@pizza.com',
              subject: 'Low Stock Alert',
              message: `The ingredient ${pizza.name} (${pizza.category}) is running low on stock. Current stock: ${pizza.stock}`
            });
          } catch (error) {
            console.error('Email notification failed:', error);
          }
        }
      }
    }

    const order = await Order.create({
      orderItems,
      shippingInfo,
      paymentInfo,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      paidAt: Date.now(),
      user: req.user.id
    });

    res.status(201).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ message: 'Error creating order' });
  }
}));

// Get single order => /api/order/:id
router.get('/:id', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  // Check if user is authorized to view this order
  if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to view this order' });
  }

  res.status(200).json({
    success: true,
    order
  });
}));

// Get logged in user orders => /api/order/me
router.get('/me', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  const orders = await Order.find({ user: req.user.id });

  res.status(200).json({
    success: true,
    count: orders.length,
    orders
  });
}));

// Get all orders (Admin only) => /api/order
router.get('/', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const orders = await Order.find().populate('user', 'name email');

  res.status(200).json({
    success: true,
    count: orders.length,
    orders
  });
}));

// Update order status (Admin only) => /api/order/:id
router.put('/:id', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  if (order.orderStatus === 'Delivered') {
    return res.status(400).json({ message: 'You have already delivered this order' });
  }

  order.orderStatus = req.body.orderStatus;

  if (req.body.orderStatus === 'Delivered') {
    order.deliveredAt = Date.now();
  }

  await order.save();

  // Send email notification to user about status update
  try {
    await sendEmail({
      email: order.user.email,
      subject: 'Order Status Update',
      message: `Your order #${order._id} status has been updated to: ${order.orderStatus}`
    });
  } catch (error) {
    console.error('Email notification failed:', error);
  }

  res.status(200).json({
    success: true,
    order
  });
}));

// Delete order (Admin only) => /api/order/:id
router.delete('/:id', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  await order.remove();

  res.status(200).json({
    success: true,
    message: 'Order deleted successfully'
  });
}));

// Get order statistics (Admin only) => /api/order/stats
router.get('/stats', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const totalOrders = await Order.countDocuments();
  const totalRevenue = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $group: { _id: null, total: { $sum: '$totalPrice' } } }
  ]);

  const ordersByStatus = await Order.aggregate([
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      ordersByStatus
    }
  });
}));

module.exports = router; 