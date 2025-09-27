import React from 'react';
import { BudgetItem, Guest, Task } from '../../contexts/DataContext';

interface RecentActivityProps {
  budgetItems: BudgetItem[];
  guests: Guest[];
  tasks: Task[];
}

interface ActivityItem {
  id: string;
  type: 'budget' | 'guest' | 'task';
  title: string;
  description: string;
  timestamp: Date;
  icon: string;
  color: string;
}

const RecentActivity: React.FC<RecentActivityProps> = ({ budgetItems, guests, tasks }) => {
  // Combine all activities and sort by creation date
  const activities: ActivityItem[] = [
    // Budget activities
    ...budgetItems.slice(0, 5).map(item => ({
      id: `budget-${item.id}`,
      type: 'budget' as const,
      title: `הוצאה חדשה: ${item.supplier}`,
      description: `${item.category} - ₪${item.amount.toLocaleString('he-IL')}`,
      timestamp: item.createdAt,
      icon: '💰',
      color: '#FFD700'
    })),
    
    // Guest activities
    ...guests.slice(0, 5).map(guest => ({
      id: `guest-${guest.id}`,
      type: 'guest' as const,
      title: `אורח חדש: ${guest.name}`,
      description: `${guest.invitedCount} מוזמנים - מתנה צפויה: ₪${guest.expectedGift.toLocaleString('he-IL')}`,
      timestamp: guest.createdAt,
      icon: '👥',
      color: '#4ECDC4'
    })),
    
    // Task activities - show recently completed tasks
    ...tasks.filter(task => task.completed).slice(0, 3).map(task => ({
      id: `task-completed-${task.id}`,
      type: 'task' as const,
      title: `משימה הושלמה: ${task.title}`,
      description: task.description || 'ללא תיאור',
      timestamp: task.createdAt,
      icon: '✅',
      color: '#2ed573'
    })),
    
    // Task activities - show recent tasks added
    ...tasks.filter(task => !task.completed).slice(0, 2).map(task => ({
      id: `task-new-${task.id}`,
      type: 'task' as const,
      title: `משימה חדשה: ${task.title}`,
      description: task.description || 'ללא תיאור',
      timestamp: task.createdAt,
      icon: '📝',
      color: '#ffa502'
    }))
  ].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 8);

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffMinutes < 60) {
      return `לפני ${diffMinutes} דקות`;
    } else if (diffHours < 24) {
      return `לפני ${diffHours} שעות`;
    } else if (diffDays === 1) {
      return 'אתמול';
    } else if (diffDays < 7) {
      return `לפני ${diffDays} ימים`;
    } else {
      return date.toLocaleDateString('he-IL');
    }
  };

  if (activities.length === 0) {
    return (
      <div className="activity-card">
        <div className="card-header">
          <h3>פעילות אחרונה</h3>
          <span className="card-icon">📋</span>
        </div>
        <div className="empty-activity">
          <div className="empty-icon">🚀</div>
          <p>התחילו להוסיף נתונים לחתונה שלכם</p>
          <div className="quick-links">
            <a href="/budget" className="quick-link">הוסף הוצאה</a>
            <a href="/guests" className="quick-link">הוסף אורח</a>
            <a href="/tasks" className="quick-link">הוסף משימה</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="activity-card">
      <div className="card-header">
        <h3>פעילות אחרונה</h3>
        <span className="card-icon">📋</span>
      </div>
      
      <div className="activity-list">
        {activities.map(activity => (
          <div key={activity.id} className="activity-item">
            <div 
              className="activity-icon"
              style={{ backgroundColor: activity.color }}
            >
              {activity.icon}
            </div>
            
            <div className="activity-content">
              <div className="activity-title">{activity.title}</div>
              <div className="activity-description">{activity.description}</div>
              <div className="activity-timestamp">{formatDate(activity.timestamp)}</div>
            </div>
            
            <div className="activity-type">
              {activity.type === 'budget' && <span className="type-badge budget">תקציב</span>}
              {activity.type === 'guest' && <span className="type-badge guest">אורח</span>}
              {activity.type === 'task' && <span className="type-badge task">משימה</span>}
            </div>
          </div>
        ))}
      </div>
      
      {activities.length >= 8 && (
        <div className="activity-footer">
          <p className="view-all">
            רואים רק 8 פעילויות אחרונות
          </p>
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
