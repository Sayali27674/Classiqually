import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="container">
        <h1>Admin Dashboard</h1>
        
        <div className="dashboard-nav">
          <Link to="/admin/products" className="nav-card">
            <i className="fas fa-box"></i>
            <h3>Products</h3>
          </Link>
          <Link to="/admin/orders" className="nav-card">
            <i className="fas fa-shopping-cart"></i>
            <h3>Orders</h3>
          </Link>
          <Link to="/admin/customers" className="nav-card">
            <i className="fas fa-users"></i>
            <h3>Customers</h3>
          </Link>
          <Link to="/admin/stock" className="nav-card">
            <i className="fas fa-warehouse"></i>
            <h3>Stock</h3>
          </Link>
        </div>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Customers</h3>
              <p className="stat-value">{stats.customers}</p>
            </div>
            <div className="stat-card">
              <h3>Total Products</h3>
              <p className="stat-value">{stats.products}</p>
            </div>
            <div className="stat-card">
              <h3>Total Orders</h3>
              <p className="stat-value">{stats.orders}</p>
            </div>
            <div className="stat-card">
              <h3>Total Revenue</h3>
              <p className="stat-value">Rs. {parseFloat(stats.revenue || 0).toFixed(2)}</p>
            </div>
          </div>
        )}

        {stats && stats.lowStock && stats.lowStock.length > 0 && (
          <div className="low-stock-section">
            <h2>Low Stock Products</h2>
            <div className="low-stock-list">
              {stats.lowStock.map((product) => (
                <div key={product.id} className="low-stock-item">
                  <span>{product.name}</span>
                  <span className="stock-quantity">{product.stock_quantity} left</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
