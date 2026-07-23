import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Stock.css';

const AdminStock = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingStock, setEditingStock] = useState(null);
  const [stockQuantity, setStockQuantity] = useState('');

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const response = await axios.get('/api/admin/stock');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching stock:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStock = async (productId) => {
    try {
      await axios.put(`/api/admin/stock/${productId}`, {
        stock_quantity: parseInt(stockQuantity),
        notes: 'Stock updated by admin'
      });
      setEditingStock(null);
      setStockQuantity('');
      fetchStock();
    } catch (error) {
      console.error('Error updating stock:', error);
      alert('Error updating stock');
    }
  };

  if (loading) {
    return <div className="loading">Loading stock information...</div>;
  }

  return (
    <div className="admin-stock">
      <div className="container">
        <h1>Manage Stock</h1>
        
        <div className="stock-table">
          <table>
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className={product.stock_quantity < 10 ? 'low-stock' : ''}>
                  <td>{product.id}</td>
                  <td>{product.name}</td>
                  <td>{product.category_name}</td>
                  <td>
                    {editingStock === product.id ? (
                      <input
                        type="number"
                        value={stockQuantity}
                        onChange={(e) => setStockQuantity(e.target.value)}
                        min="0"
                      />
                    ) : (
                      <span className={product.stock_quantity < 10 ? 'stock-warning' : ''}>
                        {product.stock_quantity}
                      </span>
                    )}
                  </td>
                  <td>Rs. {product.price}</td>
                  <td>
                    {editingStock === product.id ? (
                      <>
                        <button
                          className="btn-save"
                          onClick={() => handleUpdateStock(product.id)}
                        >
                          Save
                        </button>
                        <button
                          className="btn-cancel"
                          onClick={() => {
                            setEditingStock(null);
                            setStockQuantity('');
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        className="btn-edit"
                        onClick={() => {
                          setEditingStock(product.id);
                          setStockQuantity(product.stock_quantity);
                        }}
                      >
                        Update Stock
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminStock;
