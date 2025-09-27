import React from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import StatsCards from './StatsCards';
import BudgetChart from './BudgetChart';
import GiftsChart from './GiftsChart';
import TasksProgress from './TasksProgress';
import RecentActivity from './RecentActivity';
import './Dashboard.css';

interface DashboardProps {
  userProfile?: any;
}

const Dashboard: React.FC<DashboardProps> = ({ userProfile }) => {
  const { budgetItems, guests, tasks, loading } = useData();
  const { currentUser } = useAuth();

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>טוען נתונים...</p>
      </div>
    );
  }

  // Calculate statistics
  // Use total budget from user profile, fallback to sum of budget items if not set
  const profileBudget = userProfile?.totalBudget || 0;
  const expensesTotal = budgetItems.reduce((sum, item) => sum + item.amount, 0);
  const totalBudget = profileBudget > 0 ? profileBudget : expensesTotal;
  
  
  const totalSpent = budgetItems.filter(item => item.paid).reduce((sum, item) => sum + item.amount, 0);
  const totalExpectedGifts = guests.reduce((sum, guest) => sum + guest.expectedGift, 0);
  const totalActualGifts = guests.reduce((sum, guest) => sum + (guest.actualGift || 0), 0);
  const totalGuests = guests.reduce((sum, guest) => sum + guest.invitedCount, 0);
  const actualAttendees = guests.reduce((sum, guest) => sum + (guest.actualCount || 0), 0);
  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;

  const stats = {
    budget: {
      total: totalBudget,
      spent: expensesTotal, // Use all expenses (paid + unpaid) for consistency
      remaining: totalBudget - expensesTotal,
      percentage: totalBudget > 0 ? (expensesTotal / totalBudget) * 100 : 0
    },
    gifts: {
      expected: totalExpectedGifts,
      actual: totalActualGifts,
      difference: totalActualGifts - totalExpectedGifts
    },
    guests: {
      invited: totalGuests,
      attended: actualAttendees,
      rsvpRate: totalGuests > 0 ? (actualAttendees / totalGuests) * 100 : 0
    },
    tasks: {
      completed: completedTasks,
      total: totalTasks,
      percentage: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0
    }
  };

  return (
    <div className="dashboard">
      {/* Hero Section with Image */}
      <div className="dashboard-hero">
        <div className="hero-overlay">
          <div className="hero-content">
            <div className="hero-icon">💛</div>
            <h1 className="hero-title">
              {userProfile?.groomName && userProfile?.brideName 
                ? `החתונה של ${userProfile.groomName} ו${userProfile.brideName}`
                : 'החתונה שלנו'
              }
            </h1>
            <div className="hero-details">
              <div className="wedding-date">
                <span className="date-icon">📅</span>
                <span>
                  {userProfile?.weddingDate 
                    ? new Date(userProfile.weddingDate.toDate ? userProfile.weddingDate.toDate() : userProfile.weddingDate).toLocaleDateString('he-IL')
                    : '15.06.2024'
                  }
                </span>
              </div>
              <div className="wedding-location">
                <span className="location-icon">📍</span>
                <span>
                  {userProfile?.weddingLocation || 'גן האירועים המכללה'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-header">
        <h1>שלום {currentUser?.displayName?.split(' ')[0] || 'זוג יקר'} 👋</h1>
        <p className="dashboard-subtitle">
          ברוכים הבאים למרכז הבקרה של החתונה שלכם
        </p>
      </div>

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Charts Section */}
      <div className="charts-section">
        <div className="grid grid-2">
          <div className="chart-container">
            <BudgetChart budgetItems={budgetItems} />
          </div>
          <div className="chart-container">
            <GiftsChart 
              expectedGifts={stats.gifts.expected}
              actualGifts={stats.gifts.actual}
            />
          </div>
        </div>
      </div>

      {/* Progress and Activity */}
      <div className="bottom-section">
        <div className="grid grid-2">
          <div className="progress-container">
            <TasksProgress 
              completed={stats.tasks.completed}
              total={stats.tasks.total}
              percentage={stats.tasks.percentage}
            />
          </div>
          <div className="activity-container">
            <RecentActivity 
              budgetItems={budgetItems}
              guests={guests}
              tasks={tasks}
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>פעולות מהירות</h3>
        <div className="actions-grid">
          <a href="/budget" className="action-card">
            <div className="action-icon">💰</div>
            <div className="action-content">
              <h4>הוסף הוצאה</h4>
              <p>הוסף הוצאה חדשה לתקציב</p>
            </div>
          </a>
          <a href="/guests" className="action-card">
            <div className="action-icon">👥</div>
            <div className="action-content">
              <h4>הוסף אורח</h4>
              <p>הוסף אורח חדש לרשימה</p>
            </div>
          </a>
          <a href="/tasks" className="action-card">
            <div className="action-icon">✅</div>
            <div className="action-content">
              <h4>הוסף משימה</h4>
              <p>הוסף משימה חדשה לרשימה</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
