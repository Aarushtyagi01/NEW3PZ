const express = require('express');
const router = express.Router();
const Pizza = require('../models/Pizza');
const { isAuthenticatedUser, authorizeRoles } = require('../middlewares/auth');
const catchAsyncErrors = require('../middlewares/catchAsyncErrors');

// Get all pizza ingredients => /api/pizza
router.get('/', catchAsyncErrors(async (req, res, next) => {
  const pizzas = await Pizza.find({ isAvailable: true });
  
  res.status(200).json({
    success: true,
    count: pizzas.length,
    pizzas
  });
}));

// Get pizza ingredients by category => /api/pizza/category/:category
router.get('/category/:category', catchAsyncErrors(async (req, res, next) => {
  const { category } = req.params;
  const pizzas = await Pizza.find({ 
    category, 
    isAvailable: true 
  });
  
  res.status(200).json({
    success: true,
    count: pizzas.length,
    pizzas
  });
}));

// Get single pizza ingredient => /api/pizza/:id
router.get('/:id', catchAsyncErrors(async (req, res, next) => {
  const pizza = await Pizza.findById(req.params.id);
  
  if (!pizza) {
    return res.status(404).json({ message: 'Pizza ingredient not found' });
  }
  
  res.status(200).json({
    success: true,
    pizza
  });
}));

// Create new pizza ingredient (Admin only) => /api/pizza
router.post('/', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const pizza = await Pizza.create(req.body);
  
  res.status(201).json({
    success: true,
    pizza
  });
}));

// Update pizza ingredient (Admin only) => /api/pizza/:id
router.put('/:id', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  let pizza = await Pizza.findById(req.params.id);
  
  if (!pizza) {
    return res.status(404).json({ message: 'Pizza ingredient not found' });
  }
  
  pizza = await Pizza.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
    useFindAndModify: false
  });
  
  res.status(200).json({
    success: true,
    pizza
  });
}));

// Delete pizza ingredient (Admin only) => /api/pizza/:id
router.delete('/:id', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const pizza = await Pizza.findById(req.params.id);
  
  if (!pizza) {
    return res.status(404).json({ message: 'Pizza ingredient not found' });
  }
  
  await pizza.remove();
  
  res.status(200).json({
    success: true,
    message: 'Pizza ingredient deleted successfully'
  });
}));

// Update stock (Admin only) => /api/pizza/:id/stock
router.put('/:id/stock', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const { stock } = req.body;
  
  const pizza = await Pizza.findById(req.params.id);
  
  if (!pizza) {
    return res.status(404).json({ message: 'Pizza ingredient not found' });
  }
  
  pizza.stock = stock;
  await pizza.save();
  
  res.status(200).json({
    success: true,
    pizza
  });
}));

// Get low stock items (Admin only) => /api/pizza/low-stock
router.get('/low-stock', isAuthenticatedUser, authorizeRoles('admin'), catchAsyncErrors(async (req, res, next) => {
  const threshold = process.env.STOCK_THRESHOLD || 20;
  const lowStockItems = await Pizza.find({ 
    stock: { $lte: threshold },
    isAvailable: true
  });
  
  res.status(200).json({
    success: true,
    count: lowStockItems.length,
    lowStockItems
  });
}));

module.exports = router; 