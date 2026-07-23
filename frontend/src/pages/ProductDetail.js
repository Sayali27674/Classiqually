import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ProductDetail.css';
import { useAuth } from '../context/AuthContext';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, wishlistIds, syncCounts, setWishlistIds } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/products/${slug}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await axios.post('/api/cart/add', { product_id: product.id, quantity }, { withCredentials: true });
      setQuantity(1);
      await syncCounts(user);
      window.dispatchEvent(new CustomEvent('cartUpdated'));
    } catch (error) {
      console.error('Error syncing to backend:', error);
    }
  };

  const addToWishlist = async () => {
    if (!user) {
      navigate('/login');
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

  if (loading) {
    return <div className="loading">Loading product...</div>;
  }

  if (!product) {
    return <div className="error">Product not found</div>;
  }

  return (
    <div className="product-detail-page">
      <div className="container">
        <div className="product-detail">
          <div className="product-images">
            <img
              src={product.image_url || product.images?.[0]?.image_url || '/images/placeholder.jpg'}
              alt={product.name}
            />
          </div>
          
          <div className="product-info">
            <h1>{product.name}</h1>
            <p className="category">{product.category_name}</p>
            <p className="price">Rs. {product.price}</p>
            
            {product.description && (
              <div className="description">
                <h3>Description</h3>
                <p>{product.description}</p>
              </div>
            )}
            
            <div className="stock-info">
              {product.stock_quantity > 0 ? (
                <span className="in-stock">In Stock ({product.stock_quantity} available)</span>
              ) : (
                <span className="out-of-stock">Out of Stock</span>
              )}
            </div>
            
            <div className="quantity-selector">
              <label>Quantity:</label>
              <div className="quantity-controls">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  min="1"
                  max={product.stock_quantity}
                />
                <button onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}>+</button>
              </div>
            </div>
            
            <div className="product-actions">
              <button 
                className="btn btn-primary" 
                onClick={addToCart} 
                disabled={product.stock_quantity === 0}
              >
                Add to Cart
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={addToWishlist}
              >
                <i className={wishlistIds.includes(Number(product.id)) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'}></i> {wishlistIds.includes(Number(product.id)) ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
