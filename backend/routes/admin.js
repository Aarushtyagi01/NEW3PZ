const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Pizza = require('../models/Pizza');
const Order = require('../models/Order');
const { isAuthenticatedUser, authorizeRoles } = require('../middlewares/auth');
const catchAsyncErrors = require('../middlewares/catchAsyncErrors');
const sendEmail = require('../utils/sendEmail');

// Get admin dashboard stats => /api/admin/dashboard
router.get('/dashboard', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    const ordersByStatus = await Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
    ]);

    const lowStockItems = await Pizza.find({
      stock: { $lte: process.env.STOCK_THRESHOLD || 20 }
    });

    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        ordersByStatus,
        lowStockItems: lowStockItems.length
      },
      recentOrders,
      lowStockItems
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Error fetching dashboard stats' });
  }
}));

// Get all users (Admin only) => /api/admin/users
router.get('/users', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const users = await User.find().select('-password');

  res.status(200).json({
    success: true,
    count: users.length,
    users
  });
}));

// Update user role (Admin only) => /api/admin/user/:id
router.put('/user/:id', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const { role } = req.body;

  const user = await User.findByIdAndUpdate(req.params.id, { role }, {
    new: true,
    runValidators: true,
    useFindAndModify: false
  }).select('-password');

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.status(200).json({
    success: true,
    user
  });
}));

// Delete user (Admin only) => /api/admin/user/:id
router.delete('/user/:id', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  await user.remove();

  res.status(200).json({
    success: true,
    message: 'User deleted successfully'
  });
}));

// Get inventory overview (Admin only) => /api/admin/inventory
router.get('/inventory', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  try {
    const inventory = await Pizza.aggregate([
      {
        $group: {
          _id: '$category',
          items: { $push: '$$ROOT' },
          totalStock: { $sum: '$stock' },
          lowStockCount: {
            $sum: {
              $cond: [
                { $lte: ['$stock', parseInt(process.env.STOCK_THRESHOLD) || 20] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      inventory
    });
  } catch (error) {
    console.error('Inventory overview error:', error);
    res.status(500).json({ message: 'Error fetching inventory overview' });
  }
}));

// Update inventory stock (Admin only) => /api/admin/inventory/:id/stock
router.put('/inventory/:id/stock', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const { stock } = req.body;

  const pizza = await Pizza.findByIdAndUpdate(req.params.id, { stock }, {
    new: true,
    runValidators: true,
    useFindAndModify: false
  });

  if (!pizza) {
    return res.status(404).json({ message: 'Pizza ingredient not found' });
  }

  res.status(200).json({
    success: true,
    pizza
  });
}));

// Send low stock notification (Admin only) => /api/admin/notify-low-stock
router.post('/notify-low-stock', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  try {
    const lowStockItems = await Pizza.find({
      stock: { $lte: process.env.STOCK_THRESHOLD || 20 }
    });

    if (lowStockItems.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No low stock items found'
      });
    }

    // Send email notification to admin
    const message = `Low Stock Alert:\n\n${lowStockItems.map(item => 
      `${item.name} (${item.category}): ${item.stock} units remaining`
    ).join('\n')}`;

    await sendEmail({
      email: process.env.ADMIN_EMAIL || 'admin@pizza.com',
      subject: 'Low Stock Alert - Action Required',
      message
    });

    res.status(200).json({
      success: true,
      message: 'Low stock notification sent successfully',
      lowStockItems
    });
  } catch (error) {
    console.error('Low stock notification error:', error);
    res.status(500).json({ message: 'Error sending low stock notification' });
  }
}));

// Get order analytics (Admin only) => /api/admin/analytics
router.get('/analytics', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  try {
    const { period = '30' } = req.query; // days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    const orders = await Order.find({
      createdAt: { $gte: startDate }
    });

    const totalRevenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
    const averageOrderValue = totalRevenue / orders.length || 0;

    const ordersByDay = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          revenue: { $sum: '$totalPrice' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        period: `${period} days`,
        totalOrders: orders.length,
        totalRevenue,
        averageOrderValue,
        ordersByDay
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Error fetching analytics' });
  }
}));

module.exports = router; 