import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Home.css';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const navigate = useNavigate();
  const { user, wishlistIds, syncCounts, setWishlistIds } = useAuth();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories');
      const data = response.data;
      // Ensure we always store an array to avoid `.map` errors
      const list = Array.isArray(data) ? data : data?.categories || [];
      setCategories(list);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products?limit=6');
      const data = response.data;
      // Normalize to array
      const list = Array.isArray(data) ? data : data?.products || [];
      setProducts(list);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const toggleWishlist = async (product) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const productId = Number(product.id);
      if (wishlistIds.includes(productId)) {
        await axios.delete('/api/wishlist/remove', { data: { product_id: productId }, withCredentials: true });
        setWishlistIds((prev) => prev.filter((id) => id !== productId));
      } else {
        await axios.post('/api/wishlist/add', { product_id: productId }, { withCredentials: true });
        setWishlistIds((prev) => [...prev, productId]);
      }
      await syncCounts(user);
      window.dispatchEvent(new CustomEvent('wishlistUpdated'));
    } catch (error) {
      console.error('Wishlist update failed:', error);
    }
  };

  return (
    <div className="home">
      <div className="hero-section">
        <div className="hero-content">
          <h1>Welcome to Classiqually</h1>
          <p>Discover Elegant Jewelry Collections</p>
        </div>
      </div>

      <div className="gallery">
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div className="category-grid">
            {Array.isArray(categories) && categories.map((category) => (
              <Link
                key={category.id}
                to={`/products/${category.slug}`}
                className="category-box"
              >
                <div className="image">
                  {category.image_url ? (
                    <img src={category.image_url} alt={category.name} />
                  ) : (
                    <div className="placeholder-image">{category.name}</div>
                  )}
                  <div className="product-name">{category.name}</div>
                  <button className="show-more-btn">Show More</button>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="featured-products">
        <div className="container">
          <h2 className="section-title">Featured Products</h2>
          <div className="products-grid">
            {Array.isArray(products) && products.map((product) => (
              <div key={product.id} className="product-card">
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                  >
                    <i className={wishlistIds.includes(Number(product.id)) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'}></i>
                  </button>
                </div>
                <Link to={`/product/${product.slug}`}>
                  <img
                    src={product.primary_image || product.image_url || '/images/placeholder.jpg'}
                    alt={product.name}
                  />
                  <h3>{product.name}</h3>
                  <p className="price">Rs. {product.price}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
