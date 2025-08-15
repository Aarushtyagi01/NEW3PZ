# Razorpay Setup Guide for Pizza Delivery App

## Current Issues and Solutions

### 1. Invalid Test Key
The current test key `'rzp_test_51O8X8X8X8X8X8'` is not valid. You need to:

1. **Sign up for Razorpay**: Go to [razorpay.com](https://razorpay.com) and create an account
2. **Get your test keys**: In your Razorpay dashboard, go to Settings → API Keys
3. **Copy the test key**: It should look like `rzp_test_XXXXXXXXXXXXXXX`

### 2. Update the Key in Code
Replace the placeholder key in `frontend/src/App.js`:

```javascript
// Find this line around line 300
key: 'rzp_test_51O8X8X8X8X8X8', // Replace with your actual Razorpay test key

// Replace with your actual key
key: 'rzp_test_YOUR_ACTUAL_KEY_HERE',
```

### 3. Test the Integration
1. **Login as admin** (admin@pizza.com / admin123)
2. **Go to Admin Dashboard**
3. **Use the debug buttons**:
   - "Check Razorpay Status" - Shows if Razorpay is loaded
   - "Test Payment (₹1)" - Tests a minimal payment

### 4. Common Issues and Fixes

#### Issue: "Razorpay not available"
**Solution**: 
- Check if the script loaded in browser console
- Refresh the page
- Check network tab for script loading errors

#### Issue: "Invalid key format"
**Solution**: 
- Ensure you're using the correct test key format
- Test key should start with `rzp_test_`
- Live key should start with `rzp_live_`

#### Issue: "Payment failed"
**Solution**:
- Use test card numbers from Razorpay docs
- Test card: 4111 1111 1111 1111
- Test CVV: Any 3 digits
- Test expiry: Any future date

### 5. Test Card Details
Use these test cards for testing:

**Success Card:**
- Number: 4111 1111 1111 1111
- CVV: 123
- Expiry: 12/25
- Name: Any name

**Failure Card:**
- Number: 4000 0000 0000 0002
- CVV: 123
- Expiry: 12/25

### 6. Environment Variables (Recommended)
For production, use environment variables:

```javascript
// Create .env file in frontend folder
REACT_APP_RAZORPAY_KEY=rzp_test_YOUR_KEY_HERE

// Update code to use environment variable
key: process.env.REACT_APP_RAZORPAY_KEY,
```

### 7. Debug Steps
1. Open browser console (F12)
2. Check for any JavaScript errors
3. Use the debug buttons in admin dashboard
4. Look for network requests to Razorpay
5. Check if `window.Razorpay` exists

### 8. Production Setup
When moving to production:
1. Replace test key with live key
2. Update key format from `rzp_test_` to `rzp_live_`
3. Test with real cards (small amounts)
4. Set up webhook endpoints for payment confirmation

## Quick Test
1. Login as admin
2. Go to Admin Dashboard
3. Click "Check Razorpay Status"
4. Click "Test Payment (₹1)"
5. Use test card: 4111 1111 1111 1111

If you still have issues, check the browser console for detailed error messages. 