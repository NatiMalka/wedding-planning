import React from 'react';

interface StatsCardsProps {
  stats: {
    budget: {
      total: number;
      spent: number;
      remaining: number;
      percentage: number;
    };
    gifts: {
      expected: number;
      actual: number;
      difference: number;
    };
    guests: {
      invited: number;
      attended: number;
      rsvpRate: number;
    };
    tasks: {
      completed: number;
      total: number;
      percentage: number;
    };
  };
}

const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const formatCurrency = (amount: number) => {
    return `₪${amount.toLocaleString('he-IL')}`;
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return '#ff4757';
    if (percentage >= 70) return '#ffa502';
    return '#2ed573';
  };

  return (
    <div className="stats-cards">
      <div className="grid grid-4">
        {/* Budget Card - Simplified */}
        <div className="stats-card budget-card">
          <div className="card-header">
            <h3>תקציב החתונה</h3>
            <span className="card-icon">💰</span>
          </div>
          <div className="card-content">
            <div className="budget-simple">
              <div className="budget-total">
                <span className="label">תקציב כולל:</span>
                <span className="value">{formatCurrency(stats.budget.total)}</span>
              </div>
              <div className="budget-remaining">
                <span className="label">נותר:</span>
                <span className="value">{formatCurrency(stats.budget.remaining)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Gifts Card */}
        <div className="stats-card gifts-card">
          <div className="card-header">
            <h3>מתנות</h3>
            <span className="card-icon">🎁</span>
          </div>
          <div className="card-content">
            <div className="main-stat">
              <span className="amount">{formatCurrency(stats.gifts.actual)}</span>
              <span className="total">צפוי: {formatCurrency(stats.gifts.expected)}</span>
            </div>
            <div className="gift-comparison">
              <div className={`difference ${stats.gifts.difference >= 0 ? 'positive' : 'negative'}`}>
                {stats.gifts.difference >= 0 ? '↗' : '↘'} 
                {formatCurrency(Math.abs(stats.gifts.difference))}
              </div>
            </div>
          </div>
        </div>

        {/* Guests Card */}
        <div className="stats-card guests-card">
          <div className="card-header">
            <h3>אורחים</h3>
            <span className="card-icon">👥</span>
          </div>
          <div className="card-content">
            <div className="main-stat">
              <span className="amount">{stats.guests.attended}</span>
              <span className="total">מתוך {stats.guests.invited} מוזמנים</span>
            </div>
            <div className="rsvp-rate">
              <span className="rate-label">אחוז הגעה:</span>
              <span className="rate-value">{stats.guests.rsvpRate.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Tasks Card */}
        <div className="stats-card tasks-card">
          <div className="card-header">
            <h3>משימות</h3>
            <span className="card-icon">✅</span>
          </div>
          <div className="card-content">
            <div className="main-stat">
              <span className="amount">{stats.tasks.completed}</span>
              <span className="total">מתוך {stats.tasks.total} משימות</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ 
                  width: `${stats.tasks.percentage}%`,
                  backgroundColor: '#2ed573'
                }}
              />
            </div>
            <div className="completion-rate">
              <span className="percentage">{stats.tasks.percentage.toFixed(1)}% הושלמו</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;
