const mongoose = require('mongoose');

const pizzaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please enter pizza name'],
    trim: true,
    maxLength: [100, 'Pizza name cannot exceed 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select category'],
    enum: ['base', 'sauce', 'cheese', 'vegetable', 'meat']
  },
  price: {
    type: Number,
    required: [true, 'Please enter price'],
    min: [0, 'Price cannot be negative']
  },
  stock: {
    type: Number,
    required: [true, 'Please enter stock quantity'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  description: {
    type: String,
    maxLength: [500, 'Description cannot exceed 500 characters']
  },
  image: {
    public_id: {
      type: String,
      default: 'default_pizza'
    },
    url: {
      type: String,
      default: 'https://via.placeholder.com/200x200'
    }
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  allergens: [String],
  nutritionalInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
pizzaSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Check if stock is low
pizzaSchema.methods.isLowStock = function() {
  return this.stock <= process.env.STOCK_THRESHOLD || 20;
};

module.exports = mongoose.model('Pizza', pizzaSchema); 