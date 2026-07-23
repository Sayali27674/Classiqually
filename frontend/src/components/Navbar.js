import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, cartCount, wishlistCount, logout, syncCounts } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleCartUpdated = () => syncCounts(user);
    const handleWishlistUpdated = () => syncCounts(user);
    const handleAuthUpdated = () => syncCounts(user);

    window.addEventListener('cartUpdated', handleCartUpdated);
    window.addEventListener('wishlistUpdated', handleWishlistUpdated);
    window.addEventListener('authUpdated', handleAuthUpdated);

    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdated);
      window.removeEventListener('wishlistUpdated', handleWishlistUpdated);
      window.removeEventListener('authUpdated', handleAuthUpdated);
    };
  }, [user, syncCounts]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <img src="/images/logo21.png" alt="Logo" />
          <span>Classiqually</span>
        </Link>

        <div className="nav-address">
          <p className="add1">Deliver to</p>
          <div className="address-icon">
            <i className="fa-solid fa-location-dot"></i>
            <p>India</p>
          </div>
        </div>

        <div className="nav-search">
          <select className="search-select">
            <option value="">All</option>
          </select>
          <input type="text" placeholder="Search here" className="search-input" />
          <div className="search-icon">
            <i className="fa-solid fa-magnifying-glass"></i>
          </div>
        </div>

        {user ? (
          <>
            <div className="nav-user">
              <span>Hello, {user.firstname}</span>
            </div>
            {user.role === 'admin' && (
              <Link to="/admin" className="nav-link">
                Admin
              </Link>
            )}
            <button onClick={handleLogout} className="nav-link">
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="nav-signin">
            <p><span>Hello</span></p>
            <p className="nav-sec">Sign in</p>
          </Link>
        )}

        <Link to="/cart" className="nav-cart">
          <i className="fa-solid fa-cart-shopping"></i>
          <span>Cart ({cartCount})</span>
        </Link>

        <Link to="/wishlist" className="nav-cart">
          <i className="fa-regular fa-heart"></i>
          {wishlistCount > 0 && <span className="wishlist-badge">{wishlistCount}</span>}
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
