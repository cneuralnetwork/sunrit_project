import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { ordersAPI, billsAPI, productsAPI } from '../api';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    pendingOrders: 0,
    totalBills: 0,
    totalProducts: 0,
    approvedOrders: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [orders, bills, products] = await Promise.all([
          ordersAPI.getAll(),
          billsAPI.getAll(),
          productsAPI.getAll()
        ]);
        
        setStats({
          pendingOrders: orders.data.filter(o => o.status === 'pending').length,
          totalBills: bills.data.length,
          totalProducts: products.data.length,
          approvedOrders: orders.data.filter(o => o.status === 'approved').length
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="dashboard">
      <h2>{getGreeting()}, {user?.name}!</h2>
      <p className="welcome-text">Welcome to SunRIT Management System</p>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Products</h3>
          <p className="stat-value">{stats.totalProducts}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Orders</h3>
          <p className="stat-value">{stats.pendingOrders}</p>
        </div>
        <div className="stat-card">
          <h3>Approved Orders</h3>
          <p className="stat-value">{stats.approvedOrders}</p>
        </div>
        <div className="stat-card">
          <h3>Total Bills</h3>
          <p className="stat-value">{stats.totalBills}</p>
        </div>
      </div>

      <div className="dashboard-info">
        <h3>Your Role: {user?.role?.toUpperCase()}</h3>
        <p>Use the sidebar to navigate to different features.</p>
      </div>
    </div>
  );
}