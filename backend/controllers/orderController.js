const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.createOrder = async (req, res) => {
  try {
    const { shipping_address, payment_method } = req.body;

    // Get cart items
    const cartItems = await Cart.getItems(req.user.id);
    
    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Calculate total and verify stock
    let totalAmount = 0;
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Not enough stock for ${item.name}. Available: ${item.stock}` 
        });
      }
      totalAmount += item.price * item.quantity;
    }

    // Create order
    const order = await Order.create({
      user_id: req.user.id,
      total_amount: parseFloat(totalAmount.toFixed(2)),
      shipping_address,
      payment_method,
      items: cartItems.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price
      }))
    });

    // Update stock
    for (const item of cartItems) {
      await Product.updateStock(item.product_id, item.quantity);
    }

    // Clear cart
    await Cart.clearCart(req.user.id);

    res.status(201).json({ 
      message: 'Order created successfully', 
      order: { id: order.id, total_amount: order.total_amount }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating order', error: error.message });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.findByUser(req.user.id);
    res.json({ orders, count: orders.length });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user owns this order or is admin
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ order });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching order', error: error.message });
  }
};