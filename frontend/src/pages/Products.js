import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './Products.css';
import { useAuth } from '../context/AuthContext';

const Products = () => {
  const { category } = useParams();
  const { user, wishlistIds, syncCounts, setWishlistIds } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [category]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const url = category 
        ? `/api/products?category=${category}`
        : '/api/products';
      const response = await axios.get(url);
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    try {
      await axios.post('/api/cart/add', { product_id: product.id, quantity: 1 }, { withCredentials: true });
      await syncCounts(user);
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    } catch (error) {
      console.error('Add to cart failed:', error);
    }
  };

  const addToWishlist = async (product) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    try {
      const isAlreadySaved = wishlistIds.includes(Number(product.id));
      if (isAlreadySaved) {
        await axios.delete('/api/wishlist/remove', { data: { product_id: product.id }, withCredentials: true });
        setWishlistIds((prev) => prev.filter((id) => id !== Number(product.id)));
      } else {
        await axios.post('/api/wishlist/add', { product_id: product.id }, { withCredentials: true });
        setWishlistIds((prev) => [...prev, Number(product.id)]);
      }
      await syncCounts(user);
      window.dispatchEvent(new CustomEvent('wishlistUpdated'));
    } catch (error) {
      console.error('Wishlist update failed:', error);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <div className="products-page">
      <div className="container">
        <h1 className="page-title">
          {category ? category.replace('-', ' ').toUpperCase() : 'All Products'}
        </h1>
        
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="products-grid">
          {filteredProducts.map((product) => (
            <div key={product.id} className="product-card">
              <Link to={`/product/${product.slug}`}>
                <img
                  src={product.primary_image || product.image_url || '/images/placeholder.jpg'}
                  alt={product.name}
                />
              </Link>
              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="price">Rs. {product.price}</p>
                <div className="product-actions">
                  <button
                    className="btn-add-cart"
                    onClick={() => addToCart(product)}
                  >
                    Add to Cart
                  </button>
                  <button
                    className="btn-wishlist"
                    onClick={() => addToWishlist(product)}
                  >
                    <i className={wishlistIds.includes(Number(product.id)) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'}></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="no-products">No products found</div>
        )}
      </div>
    </div>
  );
};

export default Products;
