import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
  userProfile?: any;
}

const Layout: React.FC<LayoutProps> = ({ children, userProfile }) => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const menuItems = [
    { path: '/', label: 'דשבורד', icon: '📊' },
    { path: '/budget', label: 'תקציב והוצאות', icon: '💰' },
    { path: '/guests', label: 'אורחים ומתנות', icon: '👥' },
    { path: '/tasks', label: 'משימות', icon: '✅' },
    { path: '/settings', label: 'הגדרות', icon: '⚙️' },
  ];

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="layout">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="header-left">
            <button 
              className="menu-toggle"
              onClick={toggleSidebar}
              aria-label="תפריט"
            >
              ☰
            </button>
            <h1 className="app-title">
              🤍 תכנון חתונה
            </h1>
          </div>
          
          <div className="header-right">
            <div className="user-info">
              <img 
                src={currentUser?.photoURL || '/default-avatar.png'} 
                alt="תמונת פרופיל"
                className="user-avatar"
              />
              <span className="user-name">
                {currentUser?.displayName || 'משתמש'}
              </span>
            </div>
            <button 
              className="btn btn-secondary logout-btn"
              onClick={handleLogout}
            >
              יציאה
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {menuItems.map(item => (
              <li key={item.path} className="nav-item">
                <Link 
                  to={item.path}
                  className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="wedding-quote">
            <p>"החתונה שלכם מתחילה כאן ✨"</p>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="main-content">
        <div className="content-wrapper">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
