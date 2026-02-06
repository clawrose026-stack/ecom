import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      loadLocalCart();
    }
  }, [isAuthenticated]);

  const loadLocalCart = async () => {
    try {
      const localCart = await AsyncStorage.getItem('cart');
      if (localCart) {
        setCartItems(JSON.parse(localCart));
      }
    } catch (error) {
      console.error('Load local cart error:', error);
    }
  };

  const saveLocalCart = async (items) => {
    try {
      await AsyncStorage.setItem('cart', JSON.stringify(items));
    } catch (error) {
      console.error('Save local cart error:', error);
    }
  };

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await api.get('/cart');
      setCartItems(response.data.items || []);
    } catch (error) {
      console.error('Fetch cart error:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product, quantity = 1) => {
    try {
      if (isAuthenticated) {
        await api.post('/cart', { product_id: product.id, quantity });
        await fetchCart();
      } else {
        const existingItem = cartItems.find(item => item.product_id === product.id);
        let newCart;
        
        if (existingItem) {
          newCart = cartItems.map(item => 
            item.product_id === product.id 
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          newCart = [...cartItems, {
            id: Date.now().toString(),
            product_id: product.id,
            name: product.name,
            price: product.price,
            image_url: product.image_url,
            quantity
          }];
        }
        
        setCartItems(newCart);
        await saveLocalCart(newCart);
      }
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to add to cart' 
      };
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      if (isAuthenticated) {
        await api.put(`/cart/${itemId}`, { quantity });
        await fetchCart();
      } else {
        const newCart = quantity <= 0 
          ? cartItems.filter(item => item.id !== itemId)
          : cartItems.map(item => 
              item.id === itemId ? { ...item, quantity } : item
            );
        setCartItems(newCart);
        await saveLocalCart(newCart);
      }
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to update cart' 
      };
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      if (isAuthenticated) {
        await api.delete(`/cart/${itemId}`);
        await fetchCart();
      } else {
        const newCart = cartItems.filter(item => item.id !== itemId);
        setCartItems(newCart);
        await saveLocalCart(newCart);
      }
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to remove from cart' 
      };
    }
  };

  const clearCart = async () => {
    try {
      if (isAuthenticated) {
        await api.delete('/cart');
      }
      setCartItems([]);
      await AsyncStorage.removeItem('cart');
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to clear cart' 
      };
    }
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      cartCount, 
      cartTotal,
      loading,
      addToCart, 
      updateQuantity, 
      removeFromCart, 
      clearCart,
      fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);