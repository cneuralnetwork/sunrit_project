import { useState, useEffect } from 'react';
import { dealersAPI } from '../api';

export default function Dealers() {
  const [dealers, setDealers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    contact: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDealers();
  }, []);

  const fetchDealers = async () => {
    try {
      const response = await dealersAPI.getAll();
      setDealers(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dealersAPI.create(formData);
      setShowForm(false);
      setFormData({ username: '', password: '', name: '', contact: '' });
      fetchDealers();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create dealer');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Dealer Management</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'Add Dealer'}
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>Register New Dealer</h3>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Dealer ID (Username)</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Contact</label>
              <input
                type="text"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary">Register Dealer</button>
          </form>
        </div>
      )}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Username</th>
              <th>Contact</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {dealers.length === 0 ? (
              <tr>
                <td colSpan="5">No dealers found</td>
              </tr>
            ) : (
              dealers.map(dealer => (
                <tr key={dealer.id}>
                  <td>{dealer.id}</td>
                  <td>{dealer.name}</td>
                  <td>{dealer.username}</td>
                  <td>{dealer.contact}</td>
                  <td>{new Date(dealer.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}