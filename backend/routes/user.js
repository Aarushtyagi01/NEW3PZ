const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { isAuthenticatedUser } = require('../middlewares/auth');
const catchAsyncErrors = require('../middlewares/catchAsyncErrors');
const { body, validationResult } = require('express-validator');

// Get user profile => /api/user/profile
router.get('/profile', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    user
  });
}));

// Update user profile => /api/user/profile/update
router.put('/profile/update', isAuthenticatedUser, [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters long'),
  body('phoneNumber').optional().matches(/^[0-9]{10}$/).withMessage('Please enter a valid 10-digit phone number'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Please enter a valid email')
], catchAsyncErrors(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const newUserData = {
    name: req.body.name,
    email: req.body.email,
    phoneNumber: req.body.phoneNumber,
    address: req.body.address
  };

  // Check if email is being updated and if it's already taken
  if (req.body.email && req.body.email !== req.user.email) {
    const emailExists = await User.findOne({ email: req.body.email });
    if (emailExists) {
      return res.status(400).json({ message: 'Email already exists' });
    }
  }

  const user = await User.findByIdAndUpdate(req.user.id, newUserData, {
    new: true,
    runValidators: true,
    useFindAndModify: false
  });

  res.status(200).json({
    success: true,
    user
  });
}));

// Update user password => /api/user/password/update
router.put('/password/update', isAuthenticatedUser, [
  body('oldPassword').exists().withMessage('Please enter current password'),
  body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
], catchAsyncErrors(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { oldPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id).select('+password');

  // Check old password
  const isPasswordMatched = await user.comparePassword(oldPassword);
  if (!isPasswordMatched) {
    return res.status(400).json({ message: 'Old password is incorrect' });
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully'
  });
}));

// Update user avatar => /api/user/avatar/update
router.put('/avatar/update', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  const { avatar } = req.body;

  const user = await User.findByIdAndUpdate(req.user.id, { avatar }, {
    new: true,
    runValidators: true,
    useFindAndModify: false
  });

  res.status(200).json({
    success: true,
    user
  });
}));

// Delete user account => /api/user/delete
router.delete('/delete', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  await user.remove();

  res.cookie('token', null, {
    expires: new Date(Date.now()),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    message: 'Account deleted successfully'
  });
}));

// Get user preferences => /api/user/preferences
router.get('/preferences', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('name email phoneNumber address');

  res.status(200).json({
    success: true,
    preferences: user
  });
}));

// Update user preferences => /api/user/preferences
router.put('/preferences', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  const { preferences } = req.body;

  const user = await User.findByIdAndUpdate(req.user.id, preferences, {
    new: true,
    runValidators: true,
    useFindAndModify: false
  });

  res.status(200).json({
    success: true,
    user
  });
}));

module.exports = router; 