import React, { useState } from 'react';
import { Task } from '../../contexts/DataContext';
import { useData } from '../../contexts/DataContext';

interface TaskListProps {
  tasks: Task[];
  onEdit: (id: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onEdit }) => {
  const { updateTask } = useData();
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'title' | 'category' | 'created'>('dueDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [view, setView] = useState<'list' | 'kanban'>('list');

  const formatDate = (date: Date) => {
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'היום';
    if (diffDays === 1) return 'מחר';
    if (diffDays === -1) return 'אתמול';
    if (diffDays < 0) return `לפני ${Math.abs(diffDays)} ימים`;
    if (diffDays <= 7) return `בעוד ${diffDays} ימים`;
    
    return date.toLocaleDateString('he-IL', { 
      day: 'numeric', 
      month: 'short',
      year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
    });
  };

  const getPriorityInfo = (priority: string) => {
    switch (priority) {
      case 'high':
        return { label: 'דחוף', color: '#ff4757', icon: '🔴' };
      case 'medium':
        return { label: 'בינוני', color: '#ffa502', icon: '🟡' };
      case 'low':
        return { label: 'נמוך', color: '#2ed573', icon: '🟢' };
      default:
        return { label: 'לא הוגדר', color: '#666', icon: '⚪' };
    }
  };

  const getTaskStatus = (task: Task) => {
    if (task.completed) {
      return { status: 'completed', label: '✅ הושלם', class: 'completed' };
    }
    
    if (task.dueDate) {
      const today = new Date();
      const dueDate = new Date(task.dueDate);
      const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) {
        return { status: 'overdue', label: `🚨 באיחור ${Math.abs(diffDays)} ימים`, class: 'overdue' };
      } else if (diffDays === 0) {
        return { status: 'due-today', label: '⚡ יעד היום', class: 'due-today' };
      } else if (diffDays <= 3) {
        return { status: 'due-soon', label: `⚠️ יעד בעוד ${diffDays} ימים`, class: 'due-soon' };
      }
    }
    
    return { status: 'pending', label: '⏳ ממתין', class: 'pending' };
  };

  const sortedTasks = React.useMemo(() => {
    const sorted = [...tasks].sort((a, b) => {
      // Always show completed tasks at the bottom
      if (a.completed && !b.completed) return 1;
      if (!a.completed && b.completed) return -1;
      
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'dueDate':
          aValue = a.dueDate ? a.dueDate.getTime() : Infinity;
          bValue = b.dueDate ? b.dueDate.getTime() : Infinity;
          break;
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          aValue = priorityOrder[a.priority];
          bValue = priorityOrder[b.priority];
          break;
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'category':
          aValue = (a.category || '').toLowerCase();
          bValue = (b.category || '').toLowerCase();
          break;
        case 'created':
          aValue = a.createdAt.getTime();
          bValue = b.createdAt.getTime();
          break;
        default:
          return 0;
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    
    return sorted;
  }, [tasks, sortBy, sortOrder]);

  const handleSort = (newSortBy: typeof sortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  const toggleTaskCompletion = async (task: Task) => {
    try {
      await updateTask(task.id, { completed: !task.completed });
    } catch (error) {
      console.error('Error updating task completion:', error);
    }
  };

  const getSortIcon = (column: typeof sortBy) => {
    if (sortBy !== column) return '↕️';
    return sortOrder === 'asc' ? '↗️' : '↘️';
  };

  // Group tasks by status for Kanban view
  const groupedTasks = React.useMemo(() => {
    return {
      overdue: sortedTasks.filter(task => !task.completed && task.dueDate && new Date(task.dueDate) < new Date()),
      dueToday: sortedTasks.filter(task => {
        if (task.completed || !task.dueDate) return false;
        const today = new Date();
        const dueDate = new Date(task.dueDate);
        return dueDate.toDateString() === today.toDateString();
      }),
      upcoming: sortedTasks.filter(task => {
        if (task.completed || !task.dueDate) return false;
        const today = new Date();
        const dueDate = new Date(task.dueDate);
        return dueDate > today;
      }),
      noDue: sortedTasks.filter(task => !task.completed && !task.dueDate),
      completed: sortedTasks.filter(task => task.completed)
    };
  }, [sortedTasks]);

  return (
    <div className="task-list">
      {/* Controls */}
      <div className="list-controls">
        <div className="view-toggle">
          <button 
            className={`view-btn ${view === 'list' ? 'active' : ''}`}
            onClick={() => setView('list')}
          >
            📝 רשימה
          </button>
          <button 
            className={`view-btn ${view === 'kanban' ? 'active' : ''}`}
            onClick={() => setView('kanban')}
          >
            📋 לוח
          </button>
        </div>

        {view === 'list' && (
          <div className="sort-controls">
            <label>מיון לפי:</label>
            <div className="sort-buttons">
              <button 
                className={`sort-btn ${sortBy === 'dueDate' ? 'active' : ''}`}
                onClick={() => handleSort('dueDate')}
              >
                תאריך יעד {getSortIcon('dueDate')}
              </button>
              <button 
                className={`sort-btn ${sortBy === 'priority' ? 'active' : ''}`}
                onClick={() => handleSort('priority')}
              >
                דחיפות {getSortIcon('priority')}
              </button>
              <button 
                className={`sort-btn ${sortBy === 'title' ? 'active' : ''}`}
                onClick={() => handleSort('title')}
              >
                כותרת {getSortIcon('title')}
              </button>
              <button 
                className={`sort-btn ${sortBy === 'category' ? 'active' : ''}`}
                onClick={() => handleSort('category')}
              >
                קטגוריה {getSortIcon('category')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* List View */}
      {view === 'list' && (
        <div className="tasks-list-view">
          {sortedTasks.map(task => {
            const priorityInfo = getPriorityInfo(task.priority);
            const statusInfo = getTaskStatus(task);
            
            return (
              <div 
                key={task.id} 
                className={`task-item ${task.completed ? 'completed' : ''} ${statusInfo.class}`}
              >
                <div className="task-checkbox">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTaskCompletion(task)}
                    className="task-check"
                  />
                </div>
                
                <div className="task-content">
                  <div className="task-header">
                    <h3 className={`task-title ${task.completed ? 'completed-text' : ''}`}>
                      {task.title}
                    </h3>
                    <div className="task-badges">
                      <span 
                        className="priority-badge"
                        style={{ backgroundColor: priorityInfo.color }}
                      >
                        {priorityInfo.icon} {priorityInfo.label}
                      </span>
                      <span className={`status-badge ${statusInfo.class}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                  </div>
                  
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                  
                  <div className="task-meta">
                    {task.category && (
                      <span className="task-category">📋 {task.category}</span>
                    )}
                    {task.dueDate && (
                      <span className="task-due-date">
                        📅 {formatDate(task.dueDate)}
                      </span>
                    )}
                    <span className="task-created">
                      נוצר: {task.createdAt.toLocaleDateString('he-IL')}
                    </span>
                  </div>
                </div>
                
                <div className="task-actions">
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => onEdit(task.id)}
                  >
                    ✏️ ערוך
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Kanban View */}
      {view === 'kanban' && (
        <div className="kanban-view">
          <div className="kanban-columns">
            {/* Overdue Column */}
            <div className="kanban-column overdue">
              <div className="column-header">
                <h4>🚨 באיחור ({groupedTasks.overdue.length})</h4>
              </div>
              <div className="column-tasks">
                {groupedTasks.overdue.map(task => (
                  <TaskCard key={task.id} task={task} onEdit={onEdit} onToggle={toggleTaskCompletion} />
                ))}
              </div>
            </div>

            {/* Due Today Column */}
            <div className="kanban-column due-today">
              <div className="column-header">
                <h4>⚡ היום ({groupedTasks.dueToday.length})</h4>
              </div>
              <div className="column-tasks">
                {groupedTasks.dueToday.map(task => (
                  <TaskCard key={task.id} task={task} onEdit={onEdit} onToggle={toggleTaskCompletion} />
                ))}
              </div>
            </div>

            {/* Upcoming Column */}
            <div className="kanban-column upcoming">
              <div className="column-header">
                <h4>📅 בקרוב ({groupedTasks.upcoming.length})</h4>
              </div>
              <div className="column-tasks">
                {groupedTasks.upcoming.map(task => (
                  <TaskCard key={task.id} task={task} onEdit={onEdit} onToggle={toggleTaskCompletion} />
                ))}
              </div>
            </div>

            {/* No Due Date Column */}
            <div className="kanban-column no-due">
              <div className="column-header">
                <h4>📝 ללא יעד ({groupedTasks.noDue.length})</h4>
              </div>
              <div className="column-tasks">
                {groupedTasks.noDue.map(task => (
                  <TaskCard key={task.id} task={task} onEdit={onEdit} onToggle={toggleTaskCompletion} />
                ))}
              </div>
            </div>

            {/* Completed Column */}
            <div className="kanban-column completed">
              <div className="column-header">
                <h4>✅ הושלמו ({groupedTasks.completed.length})</h4>
              </div>
              <div className="column-tasks">
                {groupedTasks.completed.map(task => (
                  <TaskCard key={task.id} task={task} onEdit={onEdit} onToggle={toggleTaskCompletion} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Task Card Component for Kanban view
const TaskCard: React.FC<{
  task: Task;
  onEdit: (id: string) => void;
  onToggle: (task: Task) => void;
}> = ({ task, onEdit, onToggle }) => {
  const priorityInfo = getPriorityInfo(task.priority);
  
  return (
    <div className={`task-card ${task.completed ? 'completed' : ''}`}>
      <div className="card-header">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task)}
          className="task-check"
        />
        <span 
          className="priority-indicator"
          style={{ backgroundColor: priorityInfo.color }}
        >
          {priorityInfo.icon}
        </span>
      </div>
      
      <h4 className={`card-title ${task.completed ? 'completed-text' : ''}`}>
        {task.title}
      </h4>
      
      {task.description && (
        <p className="card-description">{task.description}</p>
      )}
      
      <div className="card-meta">
        {task.category && (
          <span className="card-category">{task.category}</span>
        )}
        {task.dueDate && (
          <span className="card-due">
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>
      
      <button 
        className="card-edit-btn"
        onClick={() => onEdit(task.id)}
        title="ערוך משימה"
      >
        ✏️
      </button>
    </div>
  );
};

function getPriorityInfo(priority: string) {
  switch (priority) {
    case 'high':
      return { label: 'דחוף', color: '#ff4757', icon: '🔴' };
    case 'medium':
      return { label: 'בינוני', color: '#ffa502', icon: '🟡' };
    case 'low':
      return { label: 'נמוך', color: '#2ed573', icon: '🟢' };
    default:
      return { label: 'לא הוגדר', color: '#666', icon: '⚪' };
  }
}

function formatDate(date: Date) {
  const today = new Date();
  const diffTime = date.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'היום';
  if (diffDays === 1) return 'מחר';
  if (diffDays === -1) return 'אתמול';
  if (diffDays < 0) return `לפני ${Math.abs(diffDays)} ימים`;
  if (diffDays <= 7) return `בעוד ${diffDays} ימים`;
  
  return date.toLocaleDateString('he-IL', { 
    day: 'numeric', 
    month: 'short',
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
  });
}

export default TaskList;
