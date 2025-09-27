import React from 'react';

interface TasksProgressProps {
  completed: number;
  total: number;
  percentage: number;
}

const TasksProgress: React.FC<TasksProgressProps> = ({ completed, total, percentage }) => {
  const getProgressColor = (percent: number) => {
    if (percent >= 80) return '#2ed573';
    if (percent >= 50) return '#ffa502';
    return '#ff4757';
  };

  const getMotivationalMessage = (percent: number) => {
    if (percent === 100) return 'מעולה! כל המשימות הושלמו! 🎉';
    if (percent >= 80) return 'כמעט שם! עוד קצת! 💪';
    if (percent >= 50) return 'באמצע הדרך, תמשיכו כך! 🚀';
    if (percent >= 25) return 'התחלה טובה, בואו נמשיך! ⭐';
    return 'בואו נתחיל לסמן משימות! 📝';
  };

  if (total === 0) {
    return (
      <div className="progress-card">
        <div className="card-header">
          <h3>התקדמות משימות</h3>
          <span className="card-icon">✅</span>
        </div>
        <div className="empty-progress">
          <div className="empty-icon">📋</div>
          <p>אין משימות עדיין</p>
          <a href="/tasks" className="btn btn-primary">הוסף משימה ראשונה</a>
        </div>
      </div>
    );
  }

  return (
    <div className="progress-card">
      <div className="card-header">
        <h3>התקדמות משימות</h3>
        <span className="card-icon">✅</span>
      </div>
      
      <div className="progress-content">
        {/* Simplified Progress */}
        <div className="progress-simple">
          <div className="progress-percentage-large">{percentage.toFixed(0)}%</div>
          <div className="progress-bar-simple">
            <div 
              className="progress-fill-simple"
              style={{ 
                width: `${percentage}%`,
                backgroundColor: getProgressColor(percentage)
              }}
            />
          </div>
          <div className="progress-details">
            <div className="completed-count">{completed} מתוך {total}</div>
            <div className="motivational-text">{getMotivationalMessage(percentage)}</div>
          </div>
        </div>

        {/* Quick Action */}
        <div className="progress-action">
          <a href="/tasks" className="btn btn-secondary">
            צפה בכל המשימות
          </a>
        </div>
      </div>
    </div>
  );
};

export default TasksProgress;
