import React from 'react';
import { Task } from '../../contexts/DataContext';

interface TaskSummaryProps {
  tasks: Task[];
}

const TaskSummary: React.FC<TaskSummaryProps> = ({ tasks }) => {
  // Calculate summary statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  // Priority breakdown
  const highPriorityTasks = tasks.filter(task => task.priority === 'high' && !task.completed).length;
  const mediumPriorityTasks = tasks.filter(task => task.priority === 'medium' && !task.completed).length;
  const lowPriorityTasks = tasks.filter(task => task.priority === 'low' && !task.completed).length;

  // Overdue tasks
  const today = new Date();
  const overdueTasks = tasks.filter(task => 
    !task.completed && 
    task.dueDate && 
    new Date(task.dueDate) < today
  );

  // Due this week
  const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const dueThisWeek = tasks.filter(task =>
    !task.completed &&
    task.dueDate &&
    new Date(task.dueDate) >= today &&
    new Date(task.dueDate) <= weekFromNow
  );

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return '#2ed573';
    if (percentage >= 50) return '#ffa502';
    return '#ff4757';
  };

  const getMotivationalMessage = (percentage: number) => {
    if (percentage === 100) return 'מעולה! כל המשימות הושלמו! 🎉';
    if (percentage >= 80) return 'כמעט שם! עוד קצת! 💪';
    if (percentage >= 60) return 'התקדמות מצוינת! 🚀';
    if (percentage >= 40) return 'באמצע הדרך, תמשיכו כך! ⭐';
    if (percentage >= 20) return 'התחלה טובה! 📝';
    return 'בואו נתחיל לסמן משימות! ✨';
  };

  return (
    <div className="task-summary">
      <div className="summary-cards">
        <div className="grid grid-4">
          {/* Total Progress */}
          <div className="summary-card progress-card">
            <div className="card-header">
              <h3>התקדמות כללית</h3>
              <span className="card-icon">🎯</span>
            </div>
            <div className="card-content">
              <div className="progress-simple">
                <div className="progress-percentage-large">{completionRate.toFixed(0)}%</div>
                <div className="progress-bar-simple">
                  <div 
                    className="progress-fill-simple"
                    style={{ 
                      width: `${completionRate}%`,
                      backgroundColor: getProgressColor(completionRate)
                    }}
                  />
                </div>
                <div className="progress-details">
                  <div className="completed-count">{completedTasks} מתוך {totalTasks}</div>
                  <div className="motivational-text">{getMotivationalMessage(completionRate)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Pending Tasks */}
          <div className="summary-card pending-card">
            <div className="card-header">
              <h3>משימות ממתינות</h3>
              <span className="card-icon">⏳</span>
            </div>
            <div className="card-content">
              <div className="main-amount">{pendingTasks}</div>
              <div className="card-subtitle">נותרו להשלמה</div>
              <div className="priority-breakdown">
                <div className="priority-item high">
                  <span className="priority-dot"></span>
                  <span>דחוף: {highPriorityTasks}</span>
                </div>
                <div className="priority-item medium">
                  <span className="priority-dot"></span>
                  <span>בינוני: {mediumPriorityTasks}</span>
                </div>
                <div className="priority-item low">
                  <span className="priority-dot"></span>
                  <span>נמוך: {lowPriorityTasks}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Overdue Tasks */}
          <div className="summary-card overdue-card">
            <div className="card-header">
              <h3>משימות באיחור</h3>
              <span className="card-icon">🚨</span>
            </div>
            <div className="card-content">
              <div className={`main-amount ${overdueTasks.length > 0 ? 'error' : 'success'}`}>
                {overdueTasks.length}
              </div>
              <div className="card-subtitle">
                {overdueTasks.length > 0 ? 'דורש תשומת לב' : 'הכל עדכני!'}
              </div>
              {overdueTasks.length > 0 && (
                <div className="overdue-list">
                  {overdueTasks.slice(0, 2).map(task => (
                    <div key={task.id} className="overdue-item">
                      <span className="task-title">{task.title}</span>
                      <span className="days-overdue">
                        {Math.ceil((today.getTime() - new Date(task.dueDate!).getTime()) / (1000 * 60 * 60 * 24))} ימים
                      </span>
                    </div>
                  ))}
                  {overdueTasks.length > 2 && (
                    <div className="more-overdue">ועוד {overdueTasks.length - 2}...</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* This Week */}
          <div className="summary-card thisweek-card">
            <div className="card-header">
              <h3>השבוע</h3>
              <span className="card-icon">📅</span>
            </div>
            <div className="card-content">
              <div className="main-amount">{dueThisWeek.length}</div>
              <div className="card-subtitle">משימות לביצוע</div>
              {dueThisWeek.length > 0 && (
                <div className="upcoming-list">
                  {dueThisWeek.slice(0, 3).map(task => (
                    <div key={task.id} className="upcoming-item">
                      <span className="task-title">{task.title}</span>
                      <span className="due-date">
                        {new Date(task.dueDate!).toLocaleDateString('he-IL', { 
                          weekday: 'short', 
                          day: 'numeric', 
                          month: 'short' 
                        })}
                      </span>
                    </div>
                  ))}
                  {dueThisWeek.length > 3 && (
                    <div className="more-upcoming">ועוד {dueThisWeek.length - 3}...</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Bar */}
      <div className="quick-stats">
        <div className="stats-container">
          <div className="stat-item">
            <span className="stat-icon">✅</span>
            <span className="stat-value">{completedTasks}</span>
            <span className="stat-label">הושלמו</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-icon">⏳</span>
            <span className="stat-value">{pendingTasks}</span>
            <span className="stat-label">ממתינות</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-icon">🔥</span>
            <span className="stat-value">{highPriorityTasks}</span>
            <span className="stat-label">דחופות</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-icon">📅</span>
            <span className="stat-value">{dueThisWeek.length}</span>
            <span className="stat-label">השבוע</span>
          </div>
        </div>
      </div>

      {/* Progress Milestones */}
      <div className="milestones">
        <h3>אבני דרך בתכנון</h3>
        <div className="milestone-track">
          <div className={`milestone ${completionRate >= 25 ? 'completed' : 'pending'}`}>
            <div className="milestone-icon">🌟</div>
            <div className="milestone-text">
              <strong>התחלה</strong>
              <span>25% משימות</span>
            </div>
          </div>
          <div className={`milestone ${completionRate >= 50 ? 'completed' : 'pending'}`}>
            <div className="milestone-icon">💪</div>
            <div className="milestone-text">
              <strong>באמצע</strong>
              <span>50% משימות</span>
            </div>
          </div>
          <div className={`milestone ${completionRate >= 75 ? 'completed' : 'pending'}`}>
            <div className="milestone-icon">🚀</div>
            <div className="milestone-text">
              <strong>כמעט שם</strong>
              <span>75% משימות</span>
            </div>
          </div>
          <div className={`milestone ${completionRate >= 100 ? 'completed' : 'pending'}`}>
            <div className="milestone-icon">🎉</div>
            <div className="milestone-text">
              <strong>סיום!</strong>
              <span>100% משימות</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskSummary;
