import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import Dashboard from './Dashboard';
import Dealers from './Dealers';
import Products from './Products';
import Orders from './Orders';
import Bills from './Bills';
import Suppliers from './Suppliers';
import Quotations from './Quotations';
import RawMaterials from './RawMaterials';
import Inventory from './Inventory';
import Reports from './Reports';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === '/dashboard' || path === '/') return 'dashboard';
    if (path === '/dealers') return 'dealers';
    if (path === '/products') return 'products';
    if (path === '/orders') return 'orders';
    if (path === '/bills') return 'bills';
    if (path === '/suppliers') return 'suppliers';
    if (path === '/quotations') return 'quotations';
    if (path === '/raw-materials') return 'raw-materials';
    if (path === '/inventory') return 'inventory';
    if (path === '/reports') return 'reports';
    return 'dashboard';
  };

  const currentPage = getCurrentPage();
  const navigateTo = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const menuItems = [];
  menuItems.push({ path: '/dashboard', label: 'Dashboard', icon: '📊' });

  if (user?.role === 'admin') {
    menuItems.push(
      { path: '/dealers', label: 'Dealers', icon: '🏪' },
      { path: '/products', label: 'Products', icon: '📦' },
      { path: '/suppliers', label: 'Suppliers', icon: '🚚' }
    );
  }
  if (user?.role === 'manager') {
    menuItems.push(
      { path: '/orders', label: 'Orders', icon: '📋' },
      { path: '/bills', label: 'Bills', icon: '💰' },
      { path: '/quotations', label: 'Quotations', icon: '📄' },
      { path: '/inventory', label: 'Inventory', icon: '📦' }
    );
  }
  if (user?.role === 'dealer') {
    menuItems.push(
      { path: '/orders', label: 'My Orders', icon: '📋' },
      { path: '/bills', label: 'Billing History', icon: '💰' }
    );
  }
  if (user?.role === 'supplier') {
    menuItems.push(
      { path: '/quotations', label: 'Quotations', icon: '📄' },
      { path: '/raw-materials', label: 'Raw Materials', icon: '🧱' }
    );
  }
  menuItems.push({ path: '/reports', label: 'Reports', icon: '📈' });

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'dealers': return <Dealers />;
      case 'products': return <Products />;
      case 'orders': return <Orders />;
      case 'bills': return <Bills />;
      case 'suppliers': return <Suppliers />;
      case 'quotations': return <Quotations />;
      case 'raw-materials': return <RawMaterials />;
      case 'inventory': return <Inventory />;
      case 'reports': return <Reports />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="header-left">
          <button className="menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>☰</button>
          <h1>SunRIT</h1>
        </div>
        <div className="header-right">
          <span className="user-info">{user?.name} ({user?.role})</span>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </header>
      <div className="main-container">
        <nav className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
          <ul>
            {menuItems.map(item => (
              <li key={item.path}>
                <a onClick={() => navigateTo(item.path)} style={{cursor:'pointer'}}>
                  <span className="icon">{item.icon}</span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <main className="content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}