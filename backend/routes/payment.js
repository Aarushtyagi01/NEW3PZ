const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const axios = require('axios');
const { isAuthenticatedUser } = require('../middlewares/auth');
const catchAsyncErrors = require('../middlewares/catchAsyncErrors');

// Initialize Razorpay with environment variables
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_51O8X8X8X8X8X8',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_razorpay_secret_key_for_dummy_testing'
});

// Process payment
router.post('/process', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  try {
    const { amount, currency = 'INR', receipt } = req.body;
    
    const options = {
      amount: amount * 100, // Convert to paise
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
      payment_capture: 1
    };
    
    const order = await razorpay.orders.create(options);
    
    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Payment processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Payment processing failed',
      error: error.message
    });
  }
}));

// Verify payment
router.post('/verify', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'test_razorpay_secret_key_for_dummy_testing')
      .update(sign.toString())
      .digest("hex");
    
    if (razorpay_signature === expectedSign) {
      res.status(200).json({
        success: true,
        message: 'Payment verified successfully'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid signature'
      });
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Payment verification failed',
      error: error.message
    });
  }
}));

// Get payment details
router.get('/:paymentId', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    
    const payment = await razorpay.payments.fetch(paymentId);
    
    res.status(200).json({
      success: true,
      payment
    });
  } catch (error) {
    console.error('Payment fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment details',
      error: error.message
    });
  }
}));

// Refund payment
router.post('/refund', isAuthenticatedUser, catchAsyncErrors(async (req, res, next) => {
  try {
    const { paymentId, amount, reason = 'Customer request' } = req.body;
    
    const refund = await razorpay.payments.refund(paymentId, {
      amount: amount * 100, // Convert to paise
      reason
    });
    
    res.status(200).json({
      success: true,
      refund
    });
  } catch (error) {
    console.error('Payment refund error:', error);
    res.status(500).json({
      success: false,
      message: 'Payment refund failed',
      error: error.message
    });
  }
}));

// Get available payment methods
router.get('/methods', catchAsyncErrors(async (req, res, next) => {
  try {
    const methods = [
      {
        id: 'razorpay',
        name: 'Razorpay',
        description: 'Secure online payment gateway',
        icon: '💳',
        supported: true
      },
      {
        id: 'cod',
        name: 'Cash on Delivery',
        description: 'Pay when you receive your order',
        icon: '💰',
        supported: true
      }
    ];
    
    res.status(200).json({
      success: true,
      methods
    });
  } catch (error) {
    console.error('Payment methods fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment methods',
      error: error.message
    });
  }
}));

module.exports = router; 
 
// Cashfree integration routes
// Create Cashfree order and return payment_session_id
router.post('/cashfree/order', catchAsyncErrors(async (req, res, next) => {
  try {
    const { amount, currency = 'INR', customer } = req.body;

    const env = process.env.CASHFREE_ENV || 'sandbox';
    const baseUrl = env === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';

    const safeCustomerId = String((customer && customer.id) ? customer.id : `cust_${Date.now()}`);

    const orderPayload = {
      order_amount: Number(amount),
      order_currency: currency,
      order_id: `order_${Date.now()}`,
      customer_details: {
        customer_id: safeCustomerId,
        customer_email: (customer && customer.email) ? String(customer.email) : 'test@example.com',
        customer_phone: (customer && customer.phone) ? String(customer.phone) : '9999999999'
      }
    };

    const headers = {
      'x-client-id': process.env.CASHFREE_APP_ID,
      'x-client-secret': process.env.CASHFREE_SECRET_KEY,
      'x-api-version': '2023-08-01',
      'Content-Type': 'application/json'
    };

    const createOrderResp = await axios.post(`${baseUrl}/orders`, orderPayload, { headers });
    const { payment_session_id, order_id } = createOrderResp.data;

    res.status(200).json({ success: true, payment_session_id, order_id });
  } catch (error) {
    console.error('Cashfree order error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Cashfree order creation failed', error: error.response?.data || error.message });
  }
}));

// Verify Cashfree order payment status
router.get('/cashfree/order/:orderId', catchAsyncErrors(async (req, res, next) => {
  try {
    const env = process.env.CASHFREE_ENV || 'sandbox';
    const baseUrl = env === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
    const headers = {
      'x-client-id': process.env.CASHFREE_APP_ID,
      'x-client-secret': process.env.CASHFREE_SECRET_KEY,
      'x-api-version': '2023-08-01'
    };
    const { orderId } = req.params;
    const resp = await axios.get(`${baseUrl}/orders/${orderId}/payments`, { headers });
    const payments = resp.data || [];
    const latest = Array.isArray(payments) && payments.length > 0 ? payments[0] : null;
    res.status(200).json({ success: true, payments, latest });
  } catch (error) {
    console.error('Cashfree verify error:', error.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Cashfree verify failed', error: error.response?.data || error.message });
  }
}));