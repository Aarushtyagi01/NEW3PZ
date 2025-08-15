const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './config.env' });

// Import models
const User = require('./models/User');
const Pizza = require('./models/Pizza');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pizza_delivery', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected for seeding'))
.catch(err => console.error('MongoDB connection error:', err));

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@pizza.com',
    password: 'admin123',
    role: 'admin',
    isVerified: true,
    phoneNumber: '1234567890',
    address: {
      street: '123 Admin Street',
      city: 'Admin City',
      state: 'Admin State',
      zipCode: '12345',
      country: 'Admin Country'
    }
  },
  {
    name: 'John Doe',
    email: 'user@pizza.com',
    password: 'user123',
    role: 'user',
    isVerified: true,
    phoneNumber: '9876543210',
    address: {
      street: '456 User Street',
      city: 'User City',
      state: 'User State',
      zipCode: '54321',
      country: 'User Country'
    }
  }
];

const pizzaIngredients = [
  // Pizza Bases
  {
    name: 'Thin Crust',
    category: 'base',
    price: 8.00,
    stock: 25,
    description: 'Classic thin and crispy crust',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Thick Crust',
    category: 'base',
    price: 10.00,
    stock: 20,
    description: 'Thick and fluffy crust',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Stuffed Crust',
    category: 'base',
    price: 12.00,
    stock: 15,
    description: 'Crust filled with cheese',
    isAvailable: true,
    isPopular: false
  },
  {
    name: 'Gluten Free',
    category: 'base',
    price: 14.00,
    stock: 10,
    description: 'Gluten-free alternative',
    isAvailable: true,
    isPopular: false
  },
  {
    name: 'Whole Wheat',
    category: 'base',
    price: 11.00,
    stock: 18,
    description: 'Healthy whole wheat option',
    isAvailable: true,
    isPopular: false
  },

  // Sauces
  {
    name: 'Tomato Basil',
    category: 'sauce',
    price: 2.00,
    stock: 30,
    description: 'Classic tomato sauce with basil',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'BBQ Sauce',
    category: 'sauce',
    price: 2.50,
    stock: 25,
    description: 'Sweet and smoky BBQ sauce',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'White Sauce',
    category: 'sauce',
    price: 3.00,
    stock: 20,
    description: 'Creamy white sauce',
    isAvailable: true,
    isPopular: false
  },
  {
    name: 'Pesto',
    category: 'sauce',
    price: 3.50,
    stock: 15,
    description: 'Fresh basil pesto',
    isAvailable: true,
    isPopular: false
  },
  {
    name: 'Buffalo',
    category: 'sauce',
    price: 3.00,
    stock: 22,
    description: 'Spicy buffalo sauce',
    isAvailable: true,
    isPopular: false
  },

  // Cheeses
  {
    name: 'Mozzarella',
    category: 'cheese',
    price: 3.00,
    stock: 40,
    description: 'Classic mozzarella cheese',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Cheddar',
    category: 'cheese',
    price: 3.50,
    stock: 30,
    description: 'Sharp cheddar cheese',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Parmesan',
    category: 'cheese',
    price: 4.00,
    stock: 25,
    description: 'Aged parmesan cheese',
    isAvailable: true,
    isPopular: false
  },
  {
    name: 'Blue Cheese',
    category: 'cheese',
    price: 5.00,
    stock: 15,
    description: 'Strong blue cheese',
    isAvailable: true,
    isPopular: false
  },

  // Vegetables
  {
    name: 'Mushrooms',
    category: 'vegetable',
    price: 1.50,
    stock: 35,
    description: 'Fresh mushrooms',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Bell Peppers',
    category: 'vegetable',
    price: 1.50,
    stock: 30,
    description: 'Colorful bell peppers',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Onions',
    category: 'vegetable',
    price: 1.00,
    stock: 45,
    description: 'Fresh onions',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Tomatoes',
    category: 'vegetable',
    price: 1.50,
    stock: 40,
    description: 'Fresh tomatoes',
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Olives',
    category: 'vegetable',
    price: 2.00,
    stock: 25,
    description: 'Black and green olives',
    isAvailable: true,
    isPopular: false
  },
  {
    name: 'Spinach',
    category: 'vegetable',
    price: 2.00,
    stock: 20,
    description: 'Fresh spinach leaves',
    isAvailable: true,
    isPopular: false
  }
];

// Seed function
const seedDB = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Pizza.deleteMany();
    console.log('Existing data cleared');

    // Create users
    const createdUsers = [];
    for (const userData of users) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      await user.save();
      createdUsers.push(user);
      console.log(`User created: ${user.email}`);
    }

    // Create pizza ingredients
    for (const ingredient of pizzaIngredients) {
      const pizza = new Pizza(ingredient);
      await pizza.save();
      console.log(`Pizza ingredient created: ${pizza.name}`);
    }

    console.log('Database seeded successfully!');
    console.log(`Created ${createdUsers.length} users`);
    console.log(`Created ${pizzaIngredients.length} pizza ingredients`);

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

// Run seeder
seedDB(); 