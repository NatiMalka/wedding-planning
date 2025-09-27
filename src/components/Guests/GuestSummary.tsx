import React from 'react';
import { Guest } from '../../contexts/DataContext';

interface GuestSummaryProps {
  guests: Guest[];
}

const GuestSummary: React.FC<GuestSummaryProps> = ({ guests }) => {
  // Calculate summary statistics
  const totalInvited = guests.reduce((sum, guest) => sum + guest.invitedCount, 0);
  const totalAttended = guests.reduce((sum, guest) => sum + (guest.actualCount || 0), 0);
  const attendanceRate = totalInvited > 0 ? (totalAttended / totalInvited) * 100 : 0;
  
  // Gift statistics
  const totalExpectedGifts = guests.reduce((sum, guest) => sum + guest.expectedGift, 0);
  const totalActualGifts = guests.reduce((sum, guest) => sum + (guest.actualGift || 0), 0);
  const giftDifference = totalActualGifts - totalExpectedGifts;
  const giftsReceived = guests.filter(guest => guest.actualGift && guest.actualGift > 0).length;
  const giftProgress = guests.length > 0 ? (giftsReceived / guests.length) * 100 : 0;

  // RSVP statistics
  const confirmedGuests = guests.filter(guest => guest.actualCount !== undefined).length;
  const pendingRSVP = guests.length - confirmedGuests;

  const formatCurrency = (amount: number) => {
    const numAmount = Math.round(amount * 100) / 100;
    return `₪${numAmount.toLocaleString('he-IL', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2 
    })}`;
  };

  return (
    <div className="guest-summary">
      <div className="summary-cards">
        <div className="grid grid-4">
          {/* Total Guests */}
          <div className="summary-card guests-card">
            <div className="card-header">
              <h3>סה"כ אורחים</h3>
              <span className="card-icon">👥</span>
            </div>
            <div className="card-content">
              <div className="main-amount">{totalInvited}</div>
              <div className="card-subtitle">
                מוזמנים • {guests.length} משפחות
              </div>
              <div className="attendance-breakdown">
                <div className="attendance-item">
                  <span className="attendance-label">הגיעו:</span>
                  <span className="attendance-value success">{totalAttended}</span>
                </div>
                <div className="attendance-rate">
                  <span className="rate-text">{attendanceRate.toFixed(1)}% אחוז הגעה</span>
                </div>
              </div>
            </div>
          </div>

          {/* Expected Gifts */}
          <div className="summary-card gifts-expected-card">
            <div className="card-header">
              <h3>מתנות צפויות</h3>
              <span className="card-icon">🎁</span>
            </div>
            <div className="card-content">
              <div className="main-amount">{formatCurrency(totalExpectedGifts)}</div>
              <div className="card-subtitle">
                על בסיס הערכות
              </div>
              <div className="average-gift">
                ממוצע למשפחה: {guests.length > 0 ? formatCurrency(totalExpectedGifts / guests.length) : '₪0'}
              </div>
            </div>
          </div>

          {/* Actual Gifts */}
          <div className="summary-card gifts-actual-card">
            <div className="card-header">
              <h3>מתנות שהתקבלו</h3>
              <span className="card-icon">💰</span>
            </div>
            <div className="card-content">
              <div className="main-amount success">{formatCurrency(totalActualGifts)}</div>
              <div className="progress-bar">
                <div 
                  className="progress-fill success"
                  style={{ width: `${giftProgress}%` }}
                />
              </div>
              <div className="card-subtitle">
                {giftsReceived} מתוך {guests.length} משפחות ({giftProgress.toFixed(1)}%)
              </div>
            </div>
          </div>

          {/* Gift Difference */}
          <div className="summary-card gift-difference-card">
            <div className="card-header">
              <h3>הפרש מתנות</h3>
              <span className="card-icon">📊</span>
            </div>
            <div className="card-content">
              <div className={`main-amount ${giftDifference >= 0 ? 'success' : 'warning'}`}>
                {giftDifference >= 0 ? '+' : ''}{formatCurrency(giftDifference)}
              </div>
              <div className="card-subtitle">
                {giftDifference >= 0 ? 'מעל הצפוי' : 'מתחת לצפוי'}
              </div>
              <div className="percentage-diff">
                {totalExpectedGifts > 0 ? (
                  `${((giftDifference / totalExpectedGifts) * 100).toFixed(1)}% הפרש`
                ) : (
                  'אין נתונים'
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RSVP Status Alert */}
      {pendingRSVP > 0 && (
        <div className="rsvp-alert">
          <div className="alert-content">
            <span className="alert-icon">📋</span>
            <div className="alert-text">
              <strong>RSVP ממתין:</strong> יש לכם {pendingRSVP} משפחות שעדיין לא אישרו הגעה
            </div>
            <div className="rsvp-details">
              אישרו: {confirmedGuests} • ממתינים: {pendingRSVP}
            </div>
          </div>
        </div>
      )}

      {/* Gift Progress Visualization */}
      <div className="gifts-progress">
        <div className="progress-header">
          <h3>התקדמות מתנות</h3>
          <div className="progress-stats">
            <span className="expected">צפוי: {formatCurrency(totalExpectedGifts)}</span>
            <span className="actual">התקבל: {formatCurrency(totalActualGifts)}</span>
          </div>
        </div>
        
        <div className="dual-progress">
          {/* Expected vs Actual Progress */}
          <div className="progress-row">
            <div className="progress-label">מתנות שהתקבלו</div>
            <div className="progress-bar-large">
              <div 
                className="progress-fill-large actual"
                style={{ 
                  width: `${totalExpectedGifts > 0 ? (totalActualGifts / totalExpectedGifts) * 100 : 0}%`
                }}
              />
            </div>
            <div className="progress-percentage">
              {totalExpectedGifts > 0 ? ((totalActualGifts / totalExpectedGifts) * 100).toFixed(1) : 0}%
            </div>
          </div>

          {/* Families Progress */}
          <div className="progress-row">
            <div className="progress-label">משפחות שנתנו מתנה</div>
            <div className="progress-bar-large">
              <div 
                className="progress-fill-large families"
                style={{ width: `${giftProgress}%` }}
              />
            </div>
            <div className="progress-percentage">
              {giftProgress.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuestSummary;
