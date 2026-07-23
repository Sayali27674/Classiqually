import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [wishlistIds, setWishlistIds] = useState([]);

  const resetAuth = () => {
    setUser(null);
    setCartCount(0);
    setWishlistCount(0);
    setWishlistIds([]);
  };

  const syncCounts = async (activeUser = user) => {
    if (!activeUser) {
      setCartCount(0);
      setWishlistCount(0);
      setWishlistIds([]);
      return;
    }

    try {
      const [cartResponse, wishlistResponse] = await Promise.all([
        axios.get('/api/cart', { withCredentials: true }),
        axios.get('/api/wishlist', { withCredentials: true })
      ]);

      const cartItems = cartResponse?.data?.data || [];
      const wishlistItems = wishlistResponse?.data?.data || [];

      setCartCount(cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0));
      setWishlistCount(wishlistItems.length);
      setWishlistIds(wishlistItems.map((item) => Number(item.product_id)));
    } catch (error) {
      console.error('Failed to sync auth counts:', error);
    }
  };

  const refreshAuth = async () => {
    try {
      const response = await axios.get('/api/auth/me', { withCredentials: true });
      if (response.data?.user) {
        setUser(response.data.user);
        await syncCounts(response.data.user);
        return response.data.user;
      }

      resetAuth();
      return null;
    } catch (error) {
      resetAuth();
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAuth();
  }, []);

  useEffect(() => {
    const handleAuthUpdated = () => {
      refreshAuth();
    };

    window.addEventListener('authUpdated', handleAuthUpdated);
    return () => window.removeEventListener('authUpdated', handleAuthUpdated);
  }, []);

  const login = async (credentials) => {
    try {
      const response = await axios.post('/api/auth/login', credentials, { withCredentials: true });
      if (response.data?.success) {
        setUser(response.data.user);
        await syncCounts(response.data.user);
        window.dispatchEvent(new Event('authUpdated'));
      }
      return response.data;
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const logout = async () => {
    try {
      await axios.post('/api/auth/logout', {}, { withCredentials: true });
    } catch (error) {
      console.error('Logout failed:', error);
    }

    resetAuth();
    window.dispatchEvent(new Event('authUpdated'));
  };

  const value = useMemo(() => ({
    user,
    loading,
    cartCount,
    wishlistCount,
    wishlistIds,
    login,
    logout,
    refreshAuth,
    syncCounts,
    setCartCount,
    setWishlistCount,
    setWishlistIds
  }), [user, loading, cartCount, wishlistCount, wishlistIds]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
