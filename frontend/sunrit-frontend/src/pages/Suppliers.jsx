import { useState, useEffect } from 'react';
import { suppliersAPI } from '../api';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ supplier_id: '', name: '', contact: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const response = await suppliersAPI.getAll();
      setSuppliers(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await suppliersAPI.create(formData);
      setShowForm(false);
      setFormData({ supplier_id: '', name: '', contact: '' });
      fetchSuppliers();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add supplier');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Supplier Management</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'Add Supplier'}
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>Add New Supplier</h3>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Supplier ID</label>
              <input type="text" value={formData.supplier_id} onChange={(e) => setFormData({ ...formData, supplier_id: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Contact</label>
              <input type="text" value={formData.contact} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary">Add Supplier</button>
          </form>
        </div>
      )}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Supplier ID</th>
              <th>Name</th>
              <th>Contact</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 ? (
              <tr><td colSpan="4">No suppliers found</td></tr>
            ) : (
              suppliers.map(s => (
                <tr key={s.id}>
                  <td>{s.supplier_id}</td>
                  <td>{s.name}</td>
                  <td>{s.contact}</td>
                  <td>{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}