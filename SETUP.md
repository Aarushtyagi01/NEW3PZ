# 🍕 Pizza Delivery Full-Stack Application Setup Guide

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)
```bash
# Clone or download the project
cd pizza-delivery-app

# Run the automated startup script
node start-project.js
```

### Option 2: Manual Setup
Follow the detailed steps below.

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn** package manager

## 🗄️ Database Setup

### 1. Install MongoDB
- **Windows**: Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
- **macOS**: `brew install mongodb-community`
- **Linux**: `sudo apt install mongodb`

### 2. Start MongoDB Service
```bash
# Windows (as Administrator)
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongodb
```

### 3. Verify MongoDB Connection
```bash
mongosh
# or
mongo
```

## 🔧 Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Edit `backend/config.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pizza_delivery
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=24h

# Email Configuration (for email verification and notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Razorpay Configuration (for payments)
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret_key

# Stock Threshold
STOCK_THRESHOLD=20
```

### 4. Seed Database
```bash
node seeder.js
```

### 5. Start Backend Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 🎨 Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Frontend Application
```bash
npm start
```

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **MongoDB**: mongodb://localhost:27017

## 👤 Default Accounts

### Admin Account
- **Email**: admin@pizza.com
- **Password**: admin123
- **Access**: Full admin dashboard, inventory management, order processing

### User Account
- **Email**: user@pizza.com
- **Password**: user123
- **Access**: Pizza builder, cart, order tracking

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify/:token` - Email verification
- `POST /api/auth/password/forgot` - Forgot password
- `PUT /api/auth/password/reset/:token` - Reset password
- `GET /api/auth/logout` - User logout

### Pizza Management
- `GET /api/pizza` - Get all ingredients
- `GET /api/pizza/category/:category` - Get ingredients by category
- `POST /api/pizza` - Create ingredient (Admin only)
- `PUT /api/pizza/:id` - Update ingredient (Admin only)
- `DELETE /api/pizza/:id` - Delete ingredient (Admin only)

### Orders
- `POST /api/order/new` - Create new order
- `GET /api/order/me` - Get user orders
- `GET /api/order/:id` - Get specific order
- `PUT /api/order/:id` - Update order status (Admin only)

### Payments
- `POST /api/payment/process` - Process payment
- `POST /api/payment/verify` - Verify payment
- `GET /api/payment/:paymentId` - Get payment details

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/users` - Get all users
- `GET /api/admin/inventory` - Inventory overview
- `GET /api/admin/analytics` - Order analytics

## 🛠️ Features Implemented

### ✅ Core Requirements
- [x] Full-stack app with React, MongoDB, and Node.js
- [x] Admin and user login with complete registration
- [x] Email verification system
- [x] Forgot password functionality
- [x] Pizza variety dashboard
- [x] Custom pizza builder (base, sauce, cheese, veggies)
- [x] Razorpay payment integration
- [x] Inventory management system
- [x] Stock tracking and updates
- [x] Email notifications for low stock
- [x] Order status management
- [x] Real-time status updates

### 🎯 Additional Features
- [x] JWT authentication
- [x] Role-based access control
- [x] Input validation
- [x] Error handling middleware
- [x] Responsive design
- [x] Real-time stock monitoring
- [x] Order analytics
- [x] User profile management

## 🔧 Configuration Options

### Email Service
Update `backend/config.env` with your email credentials:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

**Note**: For Gmail, you need to generate an "App Password" in your Google Account settings.

### Razorpay Payment
1. Sign up at [Razorpay](https://razorpay.com/)
2. Get your test API keys
3. Update `backend/config.env`:
```env
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret_key
```

### Stock Threshold
Customize the low stock alert threshold:
```env
STOCK_THRESHOLD=20
```

## 🚨 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error
```bash
# Check if MongoDB is running
sudo systemctl status mongodb

# Start MongoDB if stopped
sudo systemctl start mongodb
```

#### 2. Port Already in Use
```bash
# Kill process using port 5000
lsof -ti:5000 | xargs kill -9

# Or change port in config.env
PORT=5001
```

#### 3. Email Not Sending
- Verify email credentials in `config.env`
- Check if 2FA is enabled (use App Password)
- Ensure SMTP settings are correct

#### 4. Payment Integration Issues
- Verify Razorpay API keys
- Check if using test mode keys
- Ensure proper webhook configuration

### Debug Mode
```bash
# Backend with detailed logging
DEBUG=* npm run dev

# Frontend with React DevTools
REACT_APP_DEBUG=true npm start
```

## 📱 Testing the Application

### 1. User Registration & Login
- Test email verification flow
- Verify password reset functionality
- Test user authentication

### 2. Pizza Building
- Select different bases, sauces, cheeses
- Add/remove vegetables
- Verify price calculations
- Test cart functionality

### 3. Payment Processing
- Use Razorpay test cards
- Test successful payments
- Verify order creation
- Check stock updates

### 4. Admin Functions
- Monitor inventory levels
- Update order statuses
- View analytics dashboard
- Test low stock notifications

## 🚀 Deployment

### Backend Deployment
```bash
# Build for production
npm run build

# Set NODE_ENV
export NODE_ENV=production

# Start production server
npm start
```

### Frontend Deployment
```bash
# Navigate to frontend directory
cd frontend

# Build React app
npm run build

# Serve static files
npx serve -s build
```

## 📁 Project Structure

```
pizza-delivery-app/
├── backend/                 # Node.js backend
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API endpoints
│   ├── middlewares/        # Authentication & validation
│   ├── utils/              # Helper functions
│   ├── server.js           # Main server file
│   ├── seeder.js           # Database seeder
│   └── package.json        # Backend dependencies
├── frontend/                # React frontend
│   ├── public/             # Static files
│   │   └── index.html      # HTML template
│   ├── src/                # React source code
│   │   ├── App.js          # Main application
│   │   ├── index.js        # Entry point
│   │   └── index.css       # Styles
│   ├── package.json        # Frontend dependencies
│   ├── tailwind.config.js  # Tailwind CSS config
│   └── postcss.config.js   # PostCSS config
├── start-project.js         # Automated startup script
├── SETUP.md                # Detailed setup guide
└── README.md               # Project documentation
```

## 📚 Additional Resources

- [React Documentation](https://reactjs.org/docs/)
- [Node.js Documentation](https://nodejs.org/docs/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Documentation](https://expressjs.com/)
- [Razorpay Documentation](https://razorpay.com/docs/)

## 🤝 Support

If you encounter any issues:
1. Check the troubleshooting section
2. Verify all prerequisites are installed
3. Check console logs for error messages
4. Ensure environment variables are set correctly

## 📄 License

This project is open source and available under the MIT License.

---

**🎉 Congratulations! Your Pizza Delivery Full-Stack Application is ready to serve delicious pizzas! 🍕✨** 