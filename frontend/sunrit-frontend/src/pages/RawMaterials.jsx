import { useState, useEffect } from 'react';
import { rawMaterialsAPI } from '../api';

export default function RawMaterials() {
  const [materials, setMaterials] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', quantity: '', unit: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      const response = await rawMaterialsAPI.getAll();
      setMaterials(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await rawMaterialsAPI.create({
        name: formData.name,
        quantity: parseInt(formData.quantity),
        unit: formData.unit
      });
      setShowForm(false);
      setFormData({ name: '', quantity: '', unit: '' });
      fetchMaterials();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update stock');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Raw Material Stock</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'Update Stock'}
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>Update Raw Material Stock</h3>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Material Name</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Unit</label>
              <input type="text" value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} placeholder="e.g., kg, tons" />
            </div>
            <button type="submit" className="btn-primary">Update Stock</button>
          </form>
        </div>
      )}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Material Name</th>
              <th>Quantity</th>
              <th>Unit</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {materials.length === 0 ? (
              <tr><td colSpan="5">material unavailable</td></tr>
            ) : (
              materials.map(m => (
                <tr key={m.id}>
                  <td>{m.id}</td>
                  <td>{m.name}</td>
                  <td>{m.quantity}</td>
                  <td>{m.unit}</td>
                  <td>{new Date(m.updated_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}