import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Wishlist.css';
import { useAuth } from '../context/AuthContext';

const Wishlist = () => {
  const navigate = useNavigate();
  const { user, syncCounts } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (!user) {
      setWishlist([]);
      return;
    }

    syncWishlistWithBackend();
    window.addEventListener('wishlistUpdated', handleWishlistUpdated);
    return () => window.removeEventListener('wishlistUpdated', handleWishlistUpdated);
  }, [user]);

  const handleWishlistUpdated = () => {
    syncWishlistWithBackend();
  };

  const syncWishlistWithBackend = async () => {
    if (!user) return;

    try {
      setIsSyncing(true);
      const response = await axios.get('/api/wishlist', { withCredentials: true });

      if (response.data.success && response.data.data) {
        const backendWishlist = response.data.data.map(item => ({
          id: item.product_id,
          product_id: item.product_id,
          name: item.name,
          price: item.price,
          image_url: item.image_url,
          stock_quantity: item.stock_quantity
        }));
        setWishlist(backendWishlist);
      }
    } catch (error) {
      console.error('Error syncing wishlist:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const removeFromWishlist = (product_id) => {
    const updatedWishlist = wishlist.filter(item => item.product_id !== product_id);
    setWishlist(updatedWishlist);

    if (user) {
      axios.delete('/api/wishlist/remove', {
        data: { product_id },
        withCredentials: true
      }).catch(error => {
        console.error('Error removing from wishlist:', error);
        syncWishlistWithBackend();
      });
    }

    syncCounts(user);
    window.dispatchEvent(new CustomEvent('wishlistUpdated'));
  };

  const clearWishlist = () => {
    setWishlist([]);

    if (user) {
      axios.delete('/api/wishlist/clear', { withCredentials: true }).catch(error => {
        console.error('Error clearing wishlist:', error);
      });
    }

    syncCounts(user);
    window.dispatchEvent(new CustomEvent('wishlistUpdated'));
  };

  const addToCart = (product_id) => {
    if (!user) {
      alert('Please login to continue.');
      navigate('/login');
      return;
    }

    const item = wishlist.find(w => w.product_id === product_id);
    if (!item) return;

    axios.post(
      '/api/cart/add',
      { product_id, quantity: 1 },
      { withCredentials: true }
    ).catch(error => {
      console.error('Error adding to cart:', error);
    });

    syncCounts(user);
    window.dispatchEvent(new CustomEvent('cartUpdated'));
  };

  if (!user) {
    return (
      <div className="wishlist-page">
        <div className="container">
          <h1 className="page-title">My Wishlist</h1>
          <div className="empty-wishlist">
            <p>Please login to view your wishlist</p>
            <Link to="/login" className="btn">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-page">
      <div className="container">
        <h1 className="page-title">My Wishlist</h1>
        
        {isSyncing && <p style={{ textAlign: 'center', color: '#666', fontSize: '12px' }}>Syncing...</p>}

        {wishlist.length === 0 ? (
          <div className="empty-wishlist">
            <p>Your wishlist is empty</p>
            <Link to="/products" className="btn">
              Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div className="wishlist-header">
              <button 
                className="btn-clear" 
                onClick={clearWishlist}
              >
                Clear Wishlist
              </button>
            </div>
            
            <div className="wishlist-items">
              {wishlist.map((item) => (
                <div key={item.product_id} className="wishlist-item">
                  <img src={item.image_url} alt={item.name} />
                  <div className="item-details">
                    <h3>{item.name}</h3>
                    <p className="price">Rs. {item.price}</p>
                  </div>
                  <div className="item-actions">
                    <button 
                      className="btn" 
                      onClick={() => addToCart(item.product_id)}
                      disabled={item.stock_quantity === 0}
                    >
                      {item.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                    <button 
                      className="btn-remove" 
                      onClick={() => removeFromWishlist(item.product_id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Wishlist;