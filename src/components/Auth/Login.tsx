import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Auth.css';

const Login: React.FC = () => {
  const { currentUser, login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already logged in
  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async () => {
    try {
      setError('');
      setLoading(true);
      await login();
    } catch (error: any) {
      setError('שגיאה בכניסה למערכת. אנא נסו שוב.');
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1 className="login-title">🤍 תכנון חתונה 🤍</h1>
          <p className="login-subtitle">
            ברוכים הבאים לאפליקציית תכנון החתונה שלכם
          </p>
        </div>

        <div className="login-content">
          <div className="welcome-message">
            <h2>ניהול מושלם לחתונה מושלמת</h2>
            <ul className="features-list">
              <li>💰 ניהול תקציב ויומן הוצאות</li>
              <li>👥 רשימת אורחים ומעקב מתנות</li>
              <li>✅ רשימת משימות ותזכורות</li>
              <li>📊 דשבורד עם סטטיסטיקות וגרפים</li>
            </ul>
          </div>

          {error && (
            <div className="notification notification-error">
              {error}
            </div>
          )}

          <button 
            className="btn btn-primary login-btn"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <div className="flex-center">
                <div className="spinner"></div>
                <span>מתחבר...</span>
              </div>
            ) : (
              <>
                <span>התחברות עם Google</span>
                <span className="google-icon">🔐</span>
              </>
            )}
          </button>

          <div className="login-footer">
            <p>
              האפליקציה מאובטחת ומוגנת באמצעות Firebase
            </p>
            <p className="terms">
              בהתחברות אתם מסכימים לתנאי השימוש ומדיניות הפרטיות
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
