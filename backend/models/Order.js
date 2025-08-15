const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  orderItems: [
    {
      name: {
        type: String,
        required: true
      },
      quantity: {
        type: Number,
        required: true
      },
      image: {
        type: String,
        required: true
      },
      price: {
        type: Number,
        required: true
      },
      category: {
        type: String,
        required: true,
        enum: ['base', 'sauce', 'cheese', 'vegetable', 'meat']
      }
    }
  ],
  shippingInfo: {
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    zipCode: {
      type: String,
      required: true
    },
    phoneNo: {
      type: String,
      required: true
    }
  },
  paymentInfo: {
    id: {
      type: String,
      required: true
    },
    status: {
      type: String,
      required: true
    }
  },
  paidAt: {
    type: Date,
    required: true
  },
  itemsPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  taxPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  shippingPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  totalPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  orderStatus: {
    type: String,
    required: true,
    default: 'Processing',
    enum: ['Processing', 'Order Received', 'In Kitchen', 'Out for Delivery', 'Delivered', 'Cancelled']
  },
  deliveredAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate total price
orderSchema.methods.calculateTotalPrice = function() {
  this.itemsPrice = this.orderItems.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);
  
  this.taxPrice = this.itemsPrice * 0.05; // 5% tax
  this.shippingPrice = this.itemsPrice > 100 ? 0 : 10; // Free shipping above $100
  this.totalPrice = this.itemsPrice + this.taxPrice + this.shippingPrice;
  
  return this.totalPrice;
};

module.exports = mongoose.model('Order', orderSchema); 