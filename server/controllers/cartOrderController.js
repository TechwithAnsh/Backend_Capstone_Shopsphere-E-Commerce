const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Address = require('../models/Address');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart) cart = await Cart.create({ userId: req.user._id, items: [] });
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.upsertCartItem = async (req, res) => {
  try {
    const { productId, quantity = 1, variant = '' } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (quantity > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} items available in stock` });
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) cart = new Cart({ userId: req.user._id, items: [] });

    const existingIndex = cart.items.findIndex(
      (i) => i.productId.toString() === productId && i.variant === variant
    );

    if (existingIndex > -1) {
      if (quantity <= 0) {
        cart.items.splice(existingIndex, 1);
      } else {
        cart.items[existingIndex].quantity = quantity;
      }
    } else if (quantity > 0) {
      cart.items.push({ productId, quantity, variant });
    }

    await cart.save();
    const populated = await Cart.findById(cart._id).populate('items.productId');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.removeCartItem = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (cart) {
      cart.items = cart.items.filter((i) => i.productId.toString() !== req.params.productId);
      await cart.save();
    }
    const populated = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getWishlist = async (req, res) => {
  try {
    let wl = await Wishlist.findOne({ userId: req.user._id }).populate('productIds');
    if (!wl) wl = await Wishlist.create({ userId: req.user._id, productIds: [] });
    res.json(wl);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    let wl = await Wishlist.findOne({ userId: req.user._id });
    if (!wl) wl = new Wishlist({ userId: req.user._id, productIds: [] });

    const idx = wl.productIds.findIndex((id) => id.toString() === productId);
    if (idx > -1) wl.productIds.splice(idx, 1);
    else wl.productIds.push(productId);

    await wl.save();
    const populated = await Wishlist.findById(wl._id).populate('productIds');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(addresses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addAddress = async (req, res) => {
  try {
    const { fullName, phone, street, city, state, pincode } = req.body;
    if (!fullName || !phone || !street || !city || !state || !pincode) {
      return res.status(400).json({ message: 'All address fields are required' });
    }
    const address = await Address.create({
      userId: req.user._id,
      fullName,
      phone,
      street,
      city,
      state,
      pincode,
    });
    res.status(201).json(address);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.placeOrder = async (req, res) => {
  try {
    const { addressId, paymentMethod } = req.body;
    const address = await Address.findOne({ _id: addressId, userId: req.user._id });
    if (!address) return res.status(400).json({ message: 'Please select a valid delivery address' });

    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    let subtotal = 0;
    const itemsSnapshot = [];

    for (const item of cart.items) {
      const prod = item.productId;
      if (!prod || prod.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${prod?.name || 'item'}". Available: ${prod?.stock || 0}`,
        });
      }
      subtotal += prod.price * item.quantity;
      itemsSnapshot.push({
        productId: prod._id,
        name: prod.name,
        price: prod.price,
        quantity: item.quantity,
        variant: item.variant,
        image: prod.images?.[0] || '',
      });
    }

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.productId._id, {
        $inc: { stock: -item.quantity },
      });
    }

    const shippingFee = subtotal >= 999 ? 0 : 79;
    const totalAmount = subtotal + shippingFee;

    const order = await Order.create({
      userId: req.user._id,
      addressSnapshot: {
        fullName: address.fullName,
        phone: address.phone,
        street: address.street,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      },
      itemsSnapshot,
      subtotal,
      shippingFee,
      totalAmount,
      paymentMethod: paymentMethod || 'Mock UPI / Card Sandbox',
      paymentStatus: 'Paid (Test)',
      orderStatus: 'Placed',
    });

    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({ message: 'Order cannot be cancelled after shipping' });
    }
    order.orderStatus = 'Cancelled';
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAdminOverview = async (req, res) => {
  try {
    const [products, orders, usersCount, categories] = await Promise.all([
      Product.find().populate('categoryId', 'name').sort({ createdAt: -1 }),
      Order.find().populate('userId', 'name email').sort({ createdAt: -1 }),
      User.countDocuments(),
      require('../models/Category').find(),
    ]);

    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      stats: {
        totalProducts: products.length,
        totalOrders: orders.length,
        totalUsers: usersCount,
        totalRevenue,
      },
      products,
      orders,
      categories,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
