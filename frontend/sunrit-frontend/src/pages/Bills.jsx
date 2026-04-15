import { useState, useEffect } from 'react';
import { billsAPI, ordersAPI } from '../api';
import { useAuth } from '../AuthContext';

export default function Bills() {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const billsRes = await billsAPI.getAll({ dealer_id: user?.id });
      const ordersRes = await ordersAPI.getAll();
      setBills(billsRes.data);
      setOrders(ordersRes.data.filter(o => o.status === 'approved'));
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateBill = async (orderId) => {
    try {
      await billsAPI.generate(orderId);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to generate bill');
    }
  };

  const isManager = user?.role === 'manager';

  return (
    <div className="page">
      <div className="page-header">
        <h2>Billing History</h2>
      </div>

      {isManager && orders.length > 0 && (
        <div className="form-card">
          <h3>Generate Bill</h3>
          {error && <div className="error-message">{error}</div>}
          <div className="orders-list">
            {orders.map(order => (
              <div key={order.id} className="order-item">
                <span>{order.order_id} - ${order.total_amount.toFixed(2)}</span>
                <button onClick={() => handleGenerateBill(order.id)} className="btn-small">Generate Bill</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Bill ID</th>
              <th>Order ID</th>
              <th>Amount</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {bills.length === 0 ? (
              <tr><td colSpan="4">no records present</td></tr>
            ) : (
              bills.map(bill => (
                <tr key={bill.id}>
                  <td>{bill.bill_id}</td>
                  <td>Order #{bill.order_id}</td>
                  <td>${bill.amount.toFixed(2)}</td>
                  <td>{new Date(bill.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}