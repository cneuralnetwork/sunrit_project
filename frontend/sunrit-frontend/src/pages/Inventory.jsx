import { useState, useEffect } from 'react';
import { productsAPI, rawMaterialsAPI } from '../api';
import { useAuth } from '../AuthContext';

export default function Inventory() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [showProductForm, setShowProductForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', stock: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const [productsRes, materialsRes] = await Promise.all([
        productsAPI.getAll(),
        rawMaterialsAPI.getAll()
      ]);
      setProducts(productsRes.data);
      setMaterials(materialsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStock = async (productId) => {
    const stock = prompt('Enter new stock quantity:');
    if (stock !== null) {
      try {
        const product = products.find(p => p.id === productId);
        await productsAPI.update(productId, {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: parseInt(stock)
        });
        fetchInventory();
      } catch (err) {
        alert(err.response?.data?.detail || 'Failed to update stock');
      }
    }
  };

  const isManager = user?.role === 'manager';

  return (
    <div className="page">
      <div className="page-header">
        <h2>Inventory Management</h2>
      </div>

      <div className="inventory-section">
        <h3>Product Stock</h3>
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>Price</th>
                <th>Stock</th>
                {isManager && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr><td colSpan={isManager ? 5 : 4}>No products found</td></tr>
              ) : (
                products.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.name}</td>
                    <td>${p.price.toFixed(2)}</td>
                    <td className={p.stock === 0 ? 'out-of-stock' : ''}>{p.stock}</td>
                    {isManager && (
                      <td><button onClick={() => handleUpdateStock(p.id)} className="btn-small">Update</button></td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="inventory-section">
        <h3>Raw Material Stock</h3>
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Material Name</th>
                <th>Quantity</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {materials.length === 0 ? (
                <tr><td colSpan="4">No materials found</td></tr>
              ) : (
                materials.map(m => (
                  <tr key={m.id}>
                    <td>{m.id}</td>
                    <td>{m.name}</td>
                    <td>{m.quantity}</td>
                    <td>{m.unit}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}