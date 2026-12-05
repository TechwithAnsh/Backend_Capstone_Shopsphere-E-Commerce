require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Address = require('../models/Address');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');

const seedData = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Address.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Order.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Ansh Kumar (Admin)',
    email: 'admin@shopsphere.com',
    passwordHash: await bcrypt.hash('Admin@123', 10),
    role: 'admin',
  });

  const customer = await User.create({
    name: 'Ansh Kumar',
    email: 'ansh@customer.com',
    passwordHash: await bcrypt.hash('Customer@123', 10),
    role: 'customer',
  });

  const categories = await Category.insertMany([
    { name: 'Electronics & Audio', slug: 'electronics-audio' },
    { name: 'Fashion & Sneakers', slug: 'fashion-sneakers' },
    { name: 'Workspace & Accessories', slug: 'workspace-accessories' },
    { name: 'Fitness & Lifestyle', slug: 'fitness-lifestyle' },
  ]);

  const products = await Product.insertMany([
    {
      name: 'AeroPulse Wireless ANC Headphones',
      description: 'Active noise-cancelling over-ear Bluetooth 5.3 headphones with 40-hour battery life and spatial audio.',
      price: 4999,
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700'],
      categoryId: categories[0]._id,
      stock: 25,
      variants: ['Matte Black', 'Silver Mist'],
    },
    {
      name: 'ChronoFit Pro Smartwatch',
      description: 'AMOLED display fitness smartwatch with heart-rate tracking, SpO2 sensor, GPS, and 10-day battery.',
      price: 3499,
      images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700'],
      categoryId: categories[0]._id,
      stock: 18,
      variants: ['Midnight Black', 'Ocean Blue'],
    },
    {
      name: 'UrbanStride Runner Sneakers',
      description: 'Breathable knit mesh running shoes engineered with responsive cloud-foam cushioning for all-day comfort.',
      price: 2799,
      images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700'],
      categoryId: categories[1]._id,
      stock: 30,
      variants: ['UK 8', 'UK 9', 'UK 10'],
    },
    {
      name: 'KeyCraft Mechanical RGB Keyboard (75%)',
      description: 'Hot-swappable tactile mechanical keyboard with aluminum frame, PBT keycaps, and USB-C / Wireless modes.',
      price: 5499,
      images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=700'],
      categoryId: categories[2]._id,
      stock: 15,
      variants: ['Brown Switches', 'Red Linear Switches'],
    },
    {
      name: 'Nomad Everyday Tech Backpack',
      description: 'Water-resistant 16-inch laptop backpack with anti-theft pocket, luggage strap, and ergonomic back support.',
      price: 1899,
      images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700'],
      categoryId: categories[2]._id,
      stock: 40,
      variants: ['Charcoal Grey', 'Jet Black'],
    },
    {
      name: 'HydroSteel Insulated Smart Flask (750ml)',
      description: 'Double-wall vacuum stainless steel bottle keeping drinks cold for 24h and hot for 12h.',
      price: 899,
      images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700'],
      categoryId: categories[3]._id,
      stock: 50,
      variants: ['Obsidian', 'Forest Green'],
    },
  ]);

  const addr = await Address.create({
    userId: customer._id,
    fullName: 'Ansh Kumar',
    phone: '9876543210',
    street: 'B-42, Sector 62, Tech Park Road',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001',
  });

  await Order.create({
    userId: customer._id,
    addressSnapshot: {
      fullName: addr.fullName,
      phone: addr.phone,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    },
    itemsSnapshot: [
      {
        productId: products[0]._id,
        name: products[0].name,
        price: products[0].price,
        quantity: 1,
        variant: 'Matte Black',
        image: products[0].images[0],
      },
    ],
    subtotal: 4999,
    shippingFee: 0,
    totalAmount: 4999,
    paymentMethod: 'Mock UPI Sandbox',
    paymentStatus: 'Paid (Test)',
    orderStatus: 'Shipped',
  });

  console.log('ShopSphere E-Commerce database seeded successfully!');
  process.exit();
};

seedData();
