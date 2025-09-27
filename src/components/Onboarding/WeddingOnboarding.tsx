import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { updateUserProfile, createWedding, joinWeddingWithCode } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import './WeddingOnboarding.css';

interface OnboardingData {
  groomName: string;
  brideName: string;
  weddingDate: string;
  weddingLocation: string;
  totalBudget: number;
  isCollaborative: boolean;
  inviteCode: string;
  mode: 'create' | 'join';
}

interface WeddingOnboardingProps {
  onComplete: () => void;
}

const WeddingOnboarding: React.FC<WeddingOnboardingProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState<OnboardingData>({
    groomName: '',
    brideName: '',
    weddingDate: '',
    weddingLocation: '',
    totalBudget: 0,
    isCollaborative: false,
    inviteCode: '',
    mode: 'create'
  });
  const [generatedInviteCode, setGeneratedInviteCode] = useState('');
  const [joinError, setJoinError] = useState('');

  const totalSteps = 8; // Updated to include collaboration steps

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleInputChange = (field: keyof OnboardingData, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FFD700', '#FFF8DC', '#FFFFFF', '#F5DEB3']
    });
  };

  const handleFinish = async () => {
    if (!currentUser) return;
    
    setIsLoading(true);
    try {
      if (formData.mode === 'create') {
        // Create new wedding
        const result = await createWedding(currentUser.uid, {
          groomName: formData.groomName,
          brideName: formData.brideName,
          weddingDate: new Date(formData.weddingDate),
          weddingLocation: formData.weddingLocation,
          totalBudget: formData.totalBudget,
          isCollaborative: formData.isCollaborative
        });
        
        if (formData.isCollaborative) {
          setGeneratedInviteCode(result.inviteCode);
        }
      } else {
        // Join existing wedding
        await joinWeddingWithCode(currentUser.uid, formData.inviteCode);
      }
      
      triggerConfetti();
      // Move to final step to show results
      setCurrentStep(totalSteps - 1);
    } catch (error: any) {
      console.error('Error saving wedding data:', error);
      if (formData.mode === 'join') {
        setJoinError(error.message || 'שגיאה בהצטרפות לחתונה');
        setCurrentStep(2); // Go back to join step
      } else {
        alert('שגיאה בשמירת הנתונים. אנא נסו שוב.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: // Collaboration mode
        return true; // Always can proceed from collaboration choice
      case 2: // Names (or join code)
        if (formData.mode === 'join') {
          return formData.inviteCode.trim().length >= 6;
        }
        return formData.groomName.trim() && formData.brideName.trim();
      case 3: // Date (only for create mode)
        return formData.mode === 'join' || formData.weddingDate;
      case 4: // Location (only for create mode)
        return formData.mode === 'join' || formData.weddingLocation.trim();
      case 5: // Budget (only for create mode)
        return formData.mode === 'join' || formData.totalBudget > 0;
      case 6: // Collaboration setup (only for create mode)
        return formData.mode === 'join' || true;
      default:
        return true;
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0
    })
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <motion.div 
            className="onboarding-step welcome-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="step-icon">🎉</div>
            <h1 className="step-title">!מזל טוב! בואו נתכנן את החתונה שלכם</h1>
            <p className="step-subtitle">נשאל אתכם כמה שאלות מהירות כדי להכין את מרחב התכנון שלכם</p>
            <motion.button 
              className="onboarding-button primary"
              onClick={handleNext}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              בואו נתחיל! 💍
            </motion.button>
          </motion.div>
        );

      case 1:
        return (
          <motion.div 
            className="onboarding-step collaboration-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="step-icon">🤝</div>
            <h2 className="step-title">איך תרצו לתכנן את החתונה?</h2>
            <p className="step-subtitle">בחרו את הדרך המתאימה לכם</p>
            
            <div className="collaboration-options">
              <motion.div 
                className={`collaboration-option ${formData.mode === 'create' ? 'selected' : ''}`}
                onClick={() => handleInputChange('mode', 'create')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="option-icon">✨</div>
                <h3>התחלת תכנון חדש</h3>
                <p>אני רוצה להתחיל לתכנן את החתונה מהתחלה</p>
                <div className="option-features">
                  <span>• יצירת מרחב תכנון חדש</span>
                  <span>• אפשרות להזמין את בן/בת הזוג</span>
                  <span>• שליטה מלאה בהגדרות</span>
                </div>
              </motion.div>

              <motion.div 
                className={`collaboration-option ${formData.mode === 'join' ? 'selected' : ''}`}
                onClick={() => handleInputChange('mode', 'join')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="option-icon">🎯</div>
                <h3>הצטרפות לתכנון קיים</h3>
                <p>בן/בת הזוג שלי כבר התחיל/ה לתכנן</p>
                <div className="option-features">
                  <span>• הצטרפות עם קוד חתונה</span>
                  <span>• גישה לכל הנתונים הקיימים</span>
                  <span>• תכנון משותף מיידי</span>
                </div>
              </motion.div>
            </div>

            <motion.button 
              className="onboarding-button primary"
              onClick={handleNext}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              המשך {formData.mode === 'create' ? '🚀' : '🎯'}
            </motion.button>
          </motion.div>
        );

      case 2:
        if (formData.mode === 'join') {
          return (
            <motion.div 
              className="onboarding-step join-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="step-icon">🔑</div>
              <h2 className="step-title">הכניסו את קוד החתונה</h2>
              <p className="step-subtitle">הקוד שקיבלתם מבן/בת הזוג שלכם</p>
              
              <div className="form-group">
                <label htmlFor="inviteCode">קוד החתונה</label>
                <input
                  type="text"
                  id="inviteCode"
                  value={formData.inviteCode}
                  onChange={(e) => {
                    handleInputChange('inviteCode', e.target.value.toUpperCase());
                    setJoinError('');
                  }}
                  placeholder="למשל: AB2024123"
                  className={`onboarding-input invite-code-input ${joinError ? 'error' : ''}`}
                  maxLength={9}
                />
                {joinError && (
                  <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    {joinError}
                  </div>
                )}
              </div>

              <div className="encouraging-message">
                <span>בעוד רגע תוכלו לראות את כל התכנון ביחד! 💕</span>
              </div>

              <motion.button 
                className={`onboarding-button ${canProceed() ? 'primary' : 'disabled'}`}
                onClick={handleFinish}
                disabled={!canProceed() || isLoading}
                whileHover={canProceed() && !isLoading ? { scale: 1.05 } : {}}
                whileTap={canProceed() && !isLoading ? { scale: 0.95 } : {}}
              >
                {isLoading ? (
                  <span className="loading-spinner">⏳ מצטרף...</span>
                ) : (
                  'הצטרף לחתונה 🎉'
                )}
              </motion.button>
            </motion.div>
          );
        } else {
          return (
            <motion.div 
              className="onboarding-step names-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="step-icon">💑</div>
              <h2 className="step-title">את מי אנחנו חוגגים?</h2>
              <p className="step-subtitle">ספרו לנו על עצמכם</p>
              
              <div className="form-group">
                <label htmlFor="groomName">שם החתן</label>
                <input
                  type="text"
                  id="groomName"
                  value={formData.groomName}
                  onChange={(e) => handleInputChange('groomName', e.target.value)}
                  placeholder="הכניסו את שם החתן"
                  className="onboarding-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="brideName">שם הכלה</label>
                <input
                  type="text"
                  id="brideName"
                  value={formData.brideName}
                  onChange={(e) => handleInputChange('brideName', e.target.value)}
                  placeholder="הכניסו את שם הכלה"
                  className="onboarding-input"
                />
              </div>

              <motion.button 
                className={`onboarding-button ${canProceed() ? 'primary' : 'disabled'}`}
                onClick={handleNext}
                disabled={!canProceed()}
                whileHover={canProceed() ? { scale: 1.05 } : {}}
                whileTap={canProceed() ? { scale: 0.95 } : {}}
              >
                המשך 💕
              </motion.button>
            </motion.div>
          );
        }

      case 3:
        if (formData.mode === 'join') {
          // Skip to final step for join mode
          setCurrentStep(totalSteps - 1);
          return null;
        }
        return (
          <motion.div 
            className="onboarding-step date-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="step-icon">📅</div>
            <h2 className="step-title">מתי היום הגדול?</h2>
            <p className="step-subtitle">בחרו את תאריך החתונה שלכם</p>
            
            <div className="form-group">
              <label htmlFor="weddingDate">תאריך החתונה</label>
              <input
                type="date"
                id="weddingDate"
                value={formData.weddingDate}
                onChange={(e) => handleInputChange('weddingDate', e.target.value)}
                className="onboarding-input date-input"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="encouraging-message">
              <span>אתם צעד אחד קרוב יותר לחתונת החלומות שלכם! 💍</span>
            </div>

            <motion.button 
              className={`onboarding-button ${canProceed() ? 'primary' : 'disabled'}`}
              onClick={handleNext}
              disabled={!canProceed()}
              whileHover={canProceed() ? { scale: 1.05 } : {}}
              whileTap={canProceed() ? { scale: 0.95 } : {}}
            >
              המשך 📅
            </motion.button>
          </motion.div>
        );

      case 4:
        if (formData.mode === 'join') {
          setCurrentStep(totalSteps - 1);
          return null;
        }
        return (
          <motion.div 
            className="onboarding-step location-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="step-icon">📍</div>
            <h2 className="step-title">איפה תתקיים החתונה?</h2>
            <p className="step-subtitle">בחרו את מקום החתונה המושלם שלכם</p>
            
            <div className="form-group">
              <label htmlFor="weddingLocation">מקום החתונה</label>
              <input
                type="text"
                id="weddingLocation"
                value={formData.weddingLocation}
                onChange={(e) => handleInputChange('weddingLocation', e.target.value)}
                placeholder="למשל: גן האירועים המכללה, אולמי רויאל, וכו'"
                className="onboarding-input"
              />
            </div>

            <div className="encouraging-message">
              <span>המקום שבו תתחילו את החיים החדשים יחד! 🏛️</span>
            </div>

            <motion.button 
              className={`onboarding-button ${canProceed() ? 'primary' : 'disabled'}`}
              onClick={handleNext}
              disabled={!canProceed()}
              whileHover={canProceed() ? { scale: 1.05 } : {}}
              whileTap={canProceed() ? { scale: 0.95 } : {}}
            >
              המשך 🎪
            </motion.button>
          </motion.div>
        );

      case 5:
        if (formData.mode === 'join') {
          setCurrentStep(totalSteps - 1);
          return null;
        }
        return (
          <motion.div 
            className="onboarding-step budget-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="step-icon">💰</div>
            <h2 className="step-title">בואו נתחיל לתכנן בתוך תקציב החלומות שלכם</h2>
            <p className="step-subtitle">כמה אתם מתכננים להשקיע בחתונה?</p>
            
            <div className="form-group">
              <label htmlFor="totalBudget">תקציב כולל (בשקלים)</label>
              <input
                type="number"
                id="totalBudget"
                value={formData.totalBudget || ''}
                onChange={(e) => handleInputChange('totalBudget', Number(e.target.value))}
                placeholder="הכניסו את התקציב הכולל"
                className="onboarding-input"
                min="0"
                step="1000"
              />
            </div>

            <div className="encouraging-message">
              <span>כל חתונה יפה במיוחד, בלי קשר לתקציב! ✨</span>
            </div>

            <motion.button 
              className={`onboarding-button ${canProceed() ? 'primary' : 'disabled'}`}
              onClick={handleNext}
              disabled={!canProceed()}
              whileHover={canProceed() ? { scale: 1.05 } : {}}
              whileTap={canProceed() ? { scale: 0.95 } : {}}
            >
              המשך 💎
            </motion.button>
          </motion.div>
        );

      case 6:
        if (formData.mode === 'join') {
          setCurrentStep(totalSteps - 1);
          return null;
        }
        return (
          <motion.div 
            className="onboarding-step collaboration-setup-step"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="step-icon">🤝</div>
            <h2 className="step-title">רוצים לתכנן ביחד?</h2>
            <p className="step-subtitle">הזמינו את בן/בת הזוג שלכם לתכנן איתכם</p>
            
            <div className="collaboration-choice">
              <motion.div 
                className={`choice-option ${formData.isCollaborative ? 'selected' : ''}`}
                onClick={() => handleInputChange('isCollaborative', true)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="choice-icon">👫</div>
                <h3>כן, נתכנן ביחד!</h3>
                <p>נקבל קוד חתונה לשיתוף עם בן/בת הזוג</p>
                <div className="choice-benefits">
                  <span>• תכנון משותף בזמן אמת</span>
                  <span>• עדכונים מיידיים לשניכם</span>
                  <span>• שיתוף באחריות והחלטות</span>
                </div>
              </motion.div>

              <motion.div 
                className={`choice-option ${!formData.isCollaborative ? 'selected' : ''}`}
                onClick={() => handleInputChange('isCollaborative', false)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="choice-icon">👤</div>
                <h3>אתכנן לבד בינתיים</h3>
                <p>אוכל להזמין מאוחר יותר מההגדרות</p>
                <div className="choice-benefits">
                  <span>• תכנון עצמאי ומהיר</span>
                  <span>• אפשרות להזמין בכל עת</span>
                  <span>• שליטה מלאה בתהליך</span>
                </div>
              </motion.div>
            </div>

            <motion.button 
              className="onboarding-button primary"
              onClick={handleFinish}
              disabled={isLoading}
              whileHover={!isLoading ? { scale: 1.05 } : {}}
              whileTap={!isLoading ? { scale: 0.95 } : {}}
            >
              {isLoading ? (
                <span className="loading-spinner">⏳ שומר...</span>
              ) : (
                `המשך ${formData.isCollaborative ? '🤝' : '🚀'}`
              )}
            </motion.button>
          </motion.div>
        );

      case 7:
        if (formData.mode === 'join') {
          return (
            <motion.div 
              className="onboarding-step join-success-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="step-icon celebration">🎉</div>
              <h2 className="step-title">!הצטרפתם בהצלחה</h2>
              <p className="step-subtitle">עכשיו אתם יכולים לתכנן את החתונה ביחד!</p>
              
              <div className="success-message">
                <div className="success-icon">✅</div>
                <p>התחברתם למרחב התכנון המשותף</p>
                <p>כל השינויים יתעדכנו בזמן אמת לשניכם</p>
              </div>

              <motion.button 
                className="onboarding-button primary large"
                onClick={onComplete}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                בואו נתחיל לתכנן! 💕
              </motion.button>
            </motion.div>
          );
        } else {
          return (
            <motion.div 
              className="onboarding-step finish-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="step-icon celebration">🎊</div>
              <h2 className="step-title">!מתכנן החתונה שלכם מוכן</h2>
              <p className="step-subtitle">
                {formData.groomName && formData.brideName 
                  ? `${formData.groomName} ו${formData.brideName}, הכל מוכן עבורכם!`
                  : 'הכל מוכן עבורכם!'
                }
              </p>
              
              {formData.isCollaborative && generatedInviteCode && (
                <div className="invite-code-section">
                  <h3>קוד החתונה שלכם:</h3>
                  <div className="invite-code-display">
                    <span className="invite-code">{generatedInviteCode}</span>
                    <button 
                      className="copy-code-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedInviteCode);
                        alert('הקוד הועתק!');
                      }}
                    >
                      📋 העתק
                    </button>
                  </div>
                  <p className="invite-instructions">
                    שתפו את הקוד הזה עם בן/בת הזוג שלכם כדי שיוכלו להצטרף לתכנון!
                  </p>
                </div>
              )}
              
              <div className="wedding-summary">
                <div className="summary-item">
                  <span className="summary-label">זוג מאושר:</span>
                  <span className="summary-value">{formData.groomName} ♥ {formData.brideName}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">תאריך החתונה:</span>
                  <span className="summary-value">
                    {new Date(formData.weddingDate).toLocaleDateString('he-IL')}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">מקום החתונה:</span>
                  <span className="summary-value">{formData.weddingLocation}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">תקציב:</span>
                  <span className="summary-value">
                    ₪{formData.totalBudget.toLocaleString('he-IL')}
                  </span>
                </div>
              </div>

              <motion.button 
                className="onboarding-button primary large"
                onClick={onComplete}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                בואו נתחיל לתכנן! 🚀
              </motion.button>
            </motion.div>
          );
        }

      default:
        return null;
    }
  };

  return (
    <div className="wedding-onboarding">
      <div className="onboarding-overlay">
        {/* Progress Indicator - Outside the container */}
        <div className="progress-indicator-top">
          <div className="progress-bar">
            <motion.div 
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / (totalSteps - 1)) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <span className="progress-text">
            שלב {currentStep + 1} מתוך {totalSteps}
          </span>
        </div>

        <div className="onboarding-container">
          {/* Step Content */}
          <AnimatePresence mode="wait" custom={1}>
            {renderStep()}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default WeddingOnboarding;
