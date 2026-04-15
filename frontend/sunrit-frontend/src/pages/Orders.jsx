import { useState, useEffect } from 'react';
import { ordersAPI, productsAPI } from '../api';
import { useAuth } from '../AuthContext';

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ product_id: '', quantity: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        user?.role === 'dealer' ? ordersAPI.getAll({ user_id: user.id }) : ordersAPI.getAll(),
        productsAPI.getAll()
      ]);
      setOrders(ordersRes.data);
      setProducts(productsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await ordersAPI.create({
        product_id: parseInt(formData.product_id),
        quantity: parseInt(formData.quantity)
      });
      setShowForm(false);
      setFormData({ product_id: '', quantity: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to place order');
    }
  };

  const handleApprove = async (orderId) => {
    try {
      await ordersAPI.approve(orderId);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to approve order');
    }
  };

  const isManager = user?.role === 'manager';
  const isDealer = user?.role === 'dealer';

  return (
    <div className="page">
      <div className="page-header">
        <h2>{isDealer ? 'My Orders' : 'Order Management'}</h2>
        {isDealer && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Cancel' : 'Place Order'}
          </button>
        )}
      </div>

      {showForm && isDealer && (
        <div className="form-card">
          <h3>Place New Order</h3>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Select Product</label>
              <select value={formData.product_id} onChange={(e) => setFormData({ ...formData, product_id: e.target.value })} required>
                <option value="">Select a product</option>
                {products.filter(p => p.stock > 0).map(p => (
                  <option key={p.id} value={p.id}>{p.name} - ${p.price} (Stock: {p.stock})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input type="number" min="1" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} required />
            </div>
            <button type="submit" className="btn-primary">Submit Order</button>
          </form>
        </div>
      )}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              {!isDealer && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan={isDealer ? 6 : 7}>No orders currently</td></tr>
            ) : (
              orders.map(order => (
                <tr key={order.id}>
                  <td>{order.order_id}</td>
                  <td>Product #{order.product_id}</td>
                  <td>{order.quantity}</td>
                  <td>${order.total_amount.toFixed(2)}</td>
                  <td><span className={`status status-${order.status}`}>{order.status}</span></td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  {!isDealer && order.status === 'pending' && (
                    <td><button onClick={() => handleApprove(order.id)} className="btn-small">Approve</button></td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}