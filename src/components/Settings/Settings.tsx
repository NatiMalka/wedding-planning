import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getWedding, updateUserProfile } from '../../contexts/DataContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { motion } from 'framer-motion';
import './Settings.css';

interface SettingsProps {
  userProfile?: any;
  onProfileUpdate?: (updatedProfile: any) => void;
}

const Settings: React.FC<SettingsProps> = ({ userProfile, onProfileUpdate }) => {
  const { currentUser, logout } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [showInviteCode, setShowInviteCode] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleEnableCollaboration = async () => {
    if (!currentUser || !userProfile?.weddingId) {
      setError('לא ניתן להפעיל שיתוף - נתונים חסרים');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // Get current wedding data
      const weddingData = await getWedding(userProfile.weddingId);
      if (!weddingData) {
        throw new Error('נתוני החתונה לא נמצאו');
      }

      // Generate invite code if not exists
      let newInviteCode = weddingData.inviteCode;
      if (!newInviteCode) {
        const year = new Date().getFullYear();
        const randomNum = Math.floor(Math.random() * 999) + 1;
        const groomInitial = weddingData.groomName.charAt(0).toUpperCase();
        const brideInitial = weddingData.brideName.charAt(0).toUpperCase();
        newInviteCode = `${groomInitial}${brideInitial}${year}${randomNum.toString().padStart(3, '0')}`;
      }

      // Update wedding to be collaborative
      const weddingRef = doc(db, 'weddings', userProfile.weddingId);
      await updateDoc(weddingRef, {
        isCollaborative: true,
        inviteCode: newInviteCode,
        updatedAt: new Date()
      });

      // Update user profile
      const updatedProfile = {
        ...userProfile,
        isCollaborative: true,
        inviteCode: newInviteCode
      };

      setInviteCode(newInviteCode);
      setShowInviteCode(true);
      setSuccess('שיתוף הופעל בהצלחה! שתפו את הקוד עם בן/בת הזוג שלכם');
      
      // Notify parent component of profile update
      if (onProfileUpdate) {
        onProfileUpdate(updatedProfile);
      }

    } catch (error: any) {
      console.error('Error enabling collaboration:', error);
      setError('שגיאה בהפעלת השיתוף: ' + (error.message || 'שגיאה לא ידועה'));
    } finally {
      setIsLoading(false);
    }
  };

  const copyInviteCode = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setSuccess('הקוד הועתק ללוח!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('שגיאה בהעתקת הקוד');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>הגדרות</h1>
        <p>נהלו את הגדרות החתונה והחשבון שלכם</p>
      </div>

      <div className="settings-content">
        {/* Wedding Information */}
        <div className="settings-section">
          <h2>פרטי החתונה</h2>
          <div className="wedding-info-card">
            <div className="info-item">
              <span className="label">זוג מאושר:</span>
              <span className="value">
                {userProfile?.groomName && userProfile?.brideName 
                  ? `${userProfile.groomName} ♥ ${userProfile.brideName}`
                  : 'לא זמין'
                }
              </span>
            </div>
            <div className="info-item">
              <span className="label">תאריך החתונה:</span>
              <span className="value">
                {userProfile?.weddingDate 
                  ? new Date(userProfile.weddingDate.toDate ? userProfile.weddingDate.toDate() : userProfile.weddingDate).toLocaleDateString('he-IL')
                  : 'לא זמין'
                }
              </span>
            </div>
            <div className="info-item">
              <span className="label">מקום החתונה:</span>
              <span className="value">{userProfile?.weddingLocation || 'לא זמין'}</span>
            </div>
            <div className="info-item">
              <span className="label">תקציב כולל:</span>
              <span className="value">
                {userProfile?.totalBudget 
                  ? `₪${userProfile.totalBudget.toLocaleString('he-IL')}`
                  : 'לא זמין'
                }
              </span>
            </div>
          </div>
        </div>

        {/* Collaboration Settings */}
        <div className="settings-section">
          <h2>שיתוף עם בן/בת הזוג</h2>
          
          {userProfile?.isCollaborative ? (
            <div className="collaboration-active">
              <div className="status-card success">
                <div className="status-icon">🤝</div>
                <div className="status-content">
                  <h3>שיתוף פעיל</h3>
                  <p>אתם מתכננים את החתונה ביחד!</p>
                  {userProfile?.inviteCode && (
                    <div className="invite-code-display">
                      <span className="code-label">קוד החתונה:</span>
                      <div className="code-container">
                        <span className="invite-code">{userProfile.inviteCode}</span>
                        <button 
                          className="copy-btn"
                          onClick={copyInviteCode}
                          title="העתק קוד"
                        >
                          📋
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="collaboration-inactive">
              <div className="status-card">
                <div className="status-icon">👤</div>
                <div className="status-content">
                  <h3>תכנון עצמאי</h3>
                  <p>אתם מתכננים את החתונה לבד כרגע</p>
                  <p className="help-text">
                    רוצים להזמין את בן/בת הזוג שלכם לתכנן איתכם? 
                    לחצו על הכפתור למטה כדי להפעיל שיתוף ולקבל קוד הזמנה.
                  </p>
                  
                  <motion.button
                    className="enable-collaboration-btn"
                    onClick={handleEnableCollaboration}
                    disabled={isLoading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isLoading ? (
                      <>
                        <span className="loading-spinner">⏳</span>
                        מפעיל שיתוף...
                      </>
                    ) : (
                      <>
                        <span className="btn-icon">🤝</span>
                        הפעל שיתוף עם בן/בת הזוג
                      </>
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Show invite code after enabling */}
              {showInviteCode && inviteCode && (
                <motion.div 
                  className="invite-code-result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="result-card success">
                    <h3>🎉 שיתוף הופעל בהצלחה!</h3>
                    <p>שתפו את הקוד הזה עם בן/בת הזוג שלכם:</p>
                    <div className="invite-code-display">
                      <div className="code-container large">
                        <span className="invite-code large">{inviteCode}</span>
                        <button 
                          className="copy-btn large"
                          onClick={copyInviteCode}
                          title="העתק קוד"
                        >
                          📋 העתק
                        </button>
                      </div>
                    </div>
                    <div className="instructions">
                      <p><strong>איך זה עובד:</strong></p>
                      <ol>
                        <li>שתפו את הקוד עם בן/בת הזוג שלכם (WhatsApp, SMS, וכו')</li>
                        <li>בן/בת הזוג נכנסים לאתר ובוחרים "הצטרפות לתכנון קיים"</li>
                        <li>הם מכניסים את הקוד ומיד יוכלו לראות ולערוך את כל הנתונים!</li>
                      </ol>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Account Settings */}
        <div className="settings-section">
          <h2>הגדרות חשבון</h2>
          <div className="account-card">
            <div className="account-info">
              <div className="info-item">
                <span className="label">אימייל:</span>
                <span className="value">{currentUser?.email}</span>
              </div>
              <div className="info-item">
                <span className="label">תפקיד:</span>
                <span className="value">
                  {userProfile?.role === 'primary' ? 'מתכנן ראשי' : 'שותף בתכנון'}
                </span>
              </div>
            </div>
            
            <div className="account-actions">
              <button 
                className="logout-btn"
                onClick={handleLogout}
              >
                <span className="btn-icon">🚪</span>
                התנתק
              </button>
            </div>
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <motion.div 
            className="message error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span className="message-icon">⚠️</span>
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div 
            className="message success"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span className="message-icon">✅</span>
            {success}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Settings;
