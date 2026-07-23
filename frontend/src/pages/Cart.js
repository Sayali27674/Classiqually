import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Cart.css';
import { useAuth } from '../context/AuthContext';

const Cart = () => {
  const navigate = useNavigate();
  const { user, syncCounts } = useAuth();
  const [cart, setCart] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (!user) {
      setCart([]);
      return;
    }

    syncCartWithBackend();
    window.addEventListener('cartUpdated', handleCartUpdated);
    return () => window.removeEventListener('cartUpdated', handleCartUpdated);
  }, [user]);

  const handleCartUpdated = () => {
    syncCartWithBackend();
  };

  const syncCartWithBackend = async () => {
    if (!user) return;

    try {
      setIsSyncing(true);
      const response = await axios.get('/api/cart', { withCredentials: true });

      if (response.data.success && response.data.data) {
        const backendCart = response.data.data.map(item => ({
          id: item.product_id,
          product_id: item.product_id,
          name: item.name,
          price: item.price,
          image_url: item.image_url,
          quantity: item.quantity,
          stock_quantity: item.stock_quantity
        }));
        setCart(backendCart);
      }
    } catch (error) {
      console.error('Error syncing cart:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const changeQuantity = (product_id, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(product_id);
      return;
    }

    const updatedCart = cart.map(item =>
      item.product_id === product_id
        ? { ...item, quantity: newQuantity }
        : item
    );
    setCart(updatedCart);

    if (user) {
      axios.put(
        '/api/cart/update',
        { product_id, quantity: newQuantity },
        { withCredentials: true }
      ).catch(error => {
        console.error('Error updating cart:', error);
        syncCartWithBackend();
      });
    }
  };

  const removeFromCart = (product_id) => {
    const updatedCart = cart.filter(item => item.product_id !== product_id);
    setCart(updatedCart);

    if (user) {
      axios.delete('/api/cart/remove', {
        data: { product_id },
        withCredentials: true
      }).catch(error => {
        console.error('Error removing from cart:', error);
        syncCartWithBackend();
      });
    }

    syncCounts(user);
    window.dispatchEvent(new CustomEvent('cartUpdated'));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const proceedToCheckout = () => {
    if (!user) {
      alert('Please login to continue.');
      navigate('/login');
      return;
    }
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    navigate('/checkout');
  };

  if (!user) {
    return (
      <div className="cart-page">
        <div className="container">
          <h1 className="page-title">Shopping Cart</h1>
          <div className="empty-cart">
            <p>Please login to view your cart</p>
            <button className="btn" onClick={() => navigate('/login')}>
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="page-title">Shopping Cart</h1>
        
        {isSyncing && <p style={{ textAlign: 'center', color: '#666', fontSize: '12px' }}>Syncing...</p>}

        {cart.length === 0 ? (
          <div className="empty-cart">
            <p>Your cart is empty</p>
            <button className="btn" onClick={() => navigate('/products')}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {cart.map((item) => (
                <div key={item.product_id} className="cart-item">
                  <img src={item.image_url} alt={item.name} className="cart-item-img" />
                  <div className="item-info">
                    <h3>{item.name}</h3>
                    <p className="item-price">Rs. {item.price}</p>
                  </div>
                  <div className="quantity">
                    <button onClick={() => changeQuantity(item.product_id, item.quantity - 1)}>-</button>
                    <input type="text" value={item.quantity} readOnly />
                    <button 
                      onClick={() => changeQuantity(item.product_id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock_quantity}
                    >
                      +
                    </button>
                  </div>
                  <p className="item-total">Rs. {(item.price * item.quantity).toFixed(2)}</p>
                  <button className="remove-btn" onClick={() => removeFromCart(item.product_id)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h2>Order Summary</h2>
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>Rs. {calculateTotal().toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping:</span>
                <span>Rs. 50.00</span>
              </div>
              <div className="summary-row">
                <span>Tax (5%):</span>
                <span>Rs. {(calculateTotal() * 0.05).toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total:</span>
                <span>Rs. {(calculateTotal() + 50 + calculateTotal() * 0.05).toFixed(2)}</span>
              </div>
              <button className="btn btn-checkout" onClick={proceedToCheckout}>
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
