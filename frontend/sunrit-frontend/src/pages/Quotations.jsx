import { useState, useEffect } from 'react';
import { quotationsAPI } from '../api';
import { useAuth } from '../AuthContext';

export default function Quotations() {
  const { user } = useAuth();
  const [quotations, setQuotations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ material_name: '', quantity: '', price: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuotations();
  }, []);

  const fetchQuotations = async () => {
    try {
      const response = await quotationsAPI.getAll();
      setQuotations(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await quotationsAPI.create({
        material_name: formData.material_name,
        quantity: parseInt(formData.quantity),
        price: parseFloat(formData.price)
      });
      setShowForm(false);
      setFormData({ material_name: '', quantity: '', price: '' });
      fetchQuotations();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit quotation');
    }
  };

  const handleApprove = async (quotationId) => {
    try {
      await quotationsAPI.approve(quotationId);
      fetchQuotations();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to approve quotation');
    }
  };

  const isSupplier = user?.role === 'supplier';
  const isManager = user?.role === 'manager';

  return (
    <div className="page">
      <div className="page-header">
        <h2>Quotation Management</h2>
        {isSupplier && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Cancel' : 'Submit Quotation'}
          </button>
        )}
      </div>

      {showForm && isSupplier && (
        <div className="form-card">
          <h3>Submit New Quotation</h3>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Material Name</label>
              <input type="text" value={formData.material_name} onChange={(e) => setFormData({ ...formData, material_name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Price</label>
              <input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required />
            </div>
            <button type="submit" className="btn-primary">Submit Quotation</button>
          </form>
        </div>
      )}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Quotation ID</th>
              <th>Material</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Status</th>
              <th>Date</th>
              {isManager && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {quotations.length === 0 ? (
              <tr><td colSpan={isManager ? 7 : 6}>No quotations found</td></tr>
            ) : (
              quotations.map(q => (
                <tr key={q.id}>
                  <td>{q.quotation_id}</td>
                  <td>{q.material_name}</td>
                  <td>{q.quantity}</td>
                  <td>${q.price.toFixed(2)}</td>
                  <td><span className={`status status-${q.status}`}>{q.status}</span></td>
                  <td>{new Date(q.created_at).toLocaleDateString()}</td>
                  {isManager && q.status === 'pending' && (
                    <td><button onClick={() => handleApprove(q.id)} className="btn-small">Approve</button></td>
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