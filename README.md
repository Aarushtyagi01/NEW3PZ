# 🍕 Pizza Delivery Full-Stack Application

A comprehensive pizza delivery application built with React, Node.js, Express, and MongoDB. Features include user authentication, custom pizza building, **Razorpay payment processing**, inventory management, and real-time order tracking.

## ✨ **New Features & Improvements**

### 🎨 **Enhanced UI/UX**
- **Smooth animations** and transitions throughout the app
- **Modern gradient backgrounds** and improved color scheme
- **Responsive design** with better mobile experience
- **Custom scrollbars** and loading animations
- **Hover effects** and interactive elements

### 💰 **INR Market Pricing**
- **Updated to Indian Rupee (₹)** pricing structure
- **Competitive market rates** for all ingredients
- **Free delivery** on orders above ₹100
- **5% tax** calculation included

### 💳 **Razorpay Integration**
- **Secure payment gateway** integration
- **Dummy test keys** for development/testing
- **Payment verification** and order processing
- **Fallback checkout** if payment fails
- **Multiple payment methods** support

## 🚀 **Quick Start**

### Option 1: Simple Mode (Recommended for Testing)
```bash
# Clone the repository
git clone <repository-url>
cd pizza-delivery-app

# Run the simple startup script (no MongoDB required)
node start-simple.js
```

### Option 2: Full Mode (with MongoDB)
```bash
# Clone the repository
git clone <repository-url>
cd pizza-delivery-app

# Set up MongoDB and environment variables
# Then run the full startup script
node start-project.js
```

## 🏗️ **Project Structure**

```
pizza-delivery-app/
├── frontend/                 # React frontend application
│   ├── public/
│   │   └── index.html       # Main HTML with Razorpay script
│   ├── src/
│   │   ├── App.js           # Main React component
│   │   ├── index.js         # React entry point
│   │   └── index.css        # Tailwind CSS + custom animations
│   └── package.json         # Frontend dependencies
├── backend/                  # Node.js backend server
│   ├── routes/              # API endpoints
│   ├── models/              # Database schemas
│   ├── middlewares/         # Authentication & validation
│   ├── utils/               # Helper functions
│   ├── server.js            # Express server
│   └── config.env           # Environment variables
├── start-simple.js          # Simple startup script
├── start-project.js         # Full startup script
└── README.md                # This file
```

## 🔑 **Default Test Accounts**

### Admin Account
- **Email:** `admin@pizza.com`
- **Password:** `admin123`
- **Role:** Administrator with full access

### User Account
- **Email:** `user@pizza.com`
- **Password:** `user123`
- **Role:** Regular user

## 💰 **Pricing Structure (INR)**

### Pizza Bases
- **Thin Crust:** ₹99
- **Thick Crust:** ₹149
- **Stuffed Crust:** ₹199
- **Gluten Free:** ₹249
- **Whole Wheat:** ₹179

### Sauces
- **Tomato Basil:** ₹29
- **BBQ Sauce:** ₹39
- **White Sauce:** ₹49
- **Pesto:** ₹59
- **Buffalo:** ₹49

### Cheeses
- **Mozzarella:** ₹49
- **Cheddar:** ₹59
- **Parmesan:** ₹69
- **Blue Cheese:** ₹89

### Vegetables
- **Mushrooms:** ₹25
- **Bell Peppers:** ₹25
- **Onions:** ₹15
- **Tomatoes:** ₹25
- **Olives:** ₹35
- **Spinach:** ₹35

### Additional Costs
- **Tax:** 5% on subtotal
- **Delivery:** Free on orders above ₹100, ₹50 otherwise

## 💳 **Payment Integration**

### Razorpay Features
- **Test Mode:** Uses dummy keys for development
- **Secure Payments:** Industry-standard encryption
- **Multiple Methods:** Cards, UPI, Net Banking
- **Order Verification:** Signature-based security
- **Refund Support:** Full refund capabilities

### Test Payment Flow
1. **Build Pizza:** Select ingredients and add to cart
2. **Checkout:** Review order and proceed to payment
3. **Razorpay:** Secure payment gateway opens
4. **Payment:** Use test card details or UPI
5. **Confirmation:** Order placed with payment ID

## 🎨 **UI Improvements**

### Visual Enhancements
- **Gradient backgrounds** for login/register forms
- **Smooth hover effects** on all interactive elements
- **Card animations** with lift effects
- **Loading states** and progress indicators
- **Responsive grid layouts** for better organization

### User Experience
- **Intuitive navigation** between sections
- **Clear visual hierarchy** for information
- **Consistent color scheme** throughout the app
- **Accessible design** with proper contrast
- **Mobile-first approach** for all components

## 🚀 **Running the Application**

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** (v6 or higher)
- **Modern web browser**

### Simple Mode (No Database)
```bash
node start-simple.js
```
- ✅ **No MongoDB required**
- ✅ **Frontend + Backend start automatically**
- ✅ **Perfect for testing and development**
- ✅ **All features work with in-memory data**

### Full Mode (With Database)
```bash
# Set up MongoDB
# Configure environment variables
node start-project.js
```
- ✅ **Full database functionality**
- ✅ **Persistent data storage**
- ✅ **Production-ready setup**
- ✅ **Email and payment features**

## 🔧 **Configuration**

### Environment Variables
```env
# Backend Configuration
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pizza_delivery
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=24h

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Razorpay Configuration
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret_key

# Stock Threshold
STOCK_THRESHOLD=20
```

## 🧪 **Testing Features**

### Payment Testing
- **Test Cards:** Use any valid test card number
- **UPI Testing:** Use test UPI IDs
- **Net Banking:** Test bank credentials
- **Wallet Testing:** Test wallet payments

### Order Testing
- **Pizza Building:** Test all ingredient combinations
- **Cart Management:** Add/remove items
- **Checkout Process:** Complete order flow
- **Status Updates:** Test order status changes

## 📱 **Access URLs**

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Admin Dashboard:** Available after admin login
- **User Dashboard:** Available after user login

## 🎯 **Key Features**

### User Features
- **Custom Pizza Builder** with real-time pricing
- **Shopping Cart** management
- **Order History** and tracking
- **Profile Management**
- **Secure Payment** processing

### Admin Features
- **Order Management** with status updates
- **Inventory Control** and stock alerts
- **User Management** and role assignment
- **Analytics Dashboard** with revenue tracking
- **Low Stock Notifications**

### Technical Features
- **JWT Authentication** with role-based access
- **RESTful API** with proper error handling
- **Real-time Updates** for order status
- **Responsive Design** for all devices
- **Secure Payment** integration

## 🚀 **Deployment**

### Frontend Deployment
```bash
cd frontend
npm run build
# Deploy build folder to hosting service
```

### Backend Deployment
```bash
cd backend
npm install --production
# Deploy to cloud platform (Heroku, AWS, etc.)
```

## 🤝 **Contributing**

1. **Fork** the repository
2. **Create** a feature branch
3. **Make** your changes
4. **Test** thoroughly
5. **Submit** a pull request

## 📄 **License**

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 **Support**

For support and questions:
- **Create an issue** in the repository
- **Check the documentation** for common solutions
- **Review the code** for implementation details

---

**🎉 Enjoy building and ordering delicious custom pizzas! 🍕** 