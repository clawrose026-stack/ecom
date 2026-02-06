const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.getCart = async (req, res) => {
  try {
    const items = await Cart.getItems(req.user.id);
    
    // Calculate totals
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    res.json({ 
      items, 
      summary: { totalItems, totalAmount: parseFloat(totalAmount.toFixed(2)) }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching cart', error: error.message });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;

    if (!product_id) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    // Check product exists and has stock
    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: 'Not enough stock available' });
    }

    const result = await Cart.addItem(req.user.id, product_id, quantity);
    res.status(201).json({ message: 'Item added to cart', ...result });
  } catch (error) {
    res.status(500).json({ message: 'Error adding to cart', error: error.message });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined) {
      return res.status(400).json({ message: 'Quantity is required' });
    }

    const result = await Cart.updateQuantity(id, req.user.id, quantity);
    
    if (!result.updated && !result.deleted) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    res.json({ message: quantity <= 0 ? 'Item removed from cart' : 'Cart updated', ...result });
  } catch (error) {
    res.status(500).json({ message: 'Error updating cart', error: error.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Cart.removeItem(id, req.user.id);
    
    if (!result.deleted) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    res.json({ message: 'Item removed from cart', ...result });
  } catch (error) {
    res.status(500).json({ message: 'Error removing from cart', error: error.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    await Cart.clearCart(req.user.id);
    res.json({ message: 'Cart cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error clearing cart', error: error.message });
  }
};