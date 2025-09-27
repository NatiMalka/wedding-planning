import React, { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import TaskSummary from './TaskSummary';
import TaskForm from './TaskForm';
import TaskList from './TaskList';
import TaskFilters from './TaskFilters';
import WeddingTemplate from './WeddingTemplate';
import './Tasks.css';

export interface TaskFilters {
  search: string;
  completed: string; // 'all' | 'completed' | 'pending'
  priority: string; // 'all' | 'high' | 'medium' | 'low'
  category: string;
  dueDate: string; // 'all' | 'overdue' | 'thisWeek' | 'thisMonth'
}

const Tasks: React.FC = () => {
  const { tasks, loading } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [showTemplate, setShowTemplate] = useState(false);
  const [filters, setFilters] = useState<TaskFilters>({
    search: '',
    completed: 'all',
    priority: 'all',
    category: 'all',
    dueDate: 'all'
  });

  // Filter tasks based on current filters
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(searchTerm);
        const matchesDescription = task.description?.toLowerCase().includes(searchTerm);
        if (!matchesTitle && !matchesDescription) {
          return false;
        }
      }

      // Completion status filter
      if (filters.completed !== 'all') {
        if (filters.completed === 'completed' && !task.completed) {
          return false;
        }
        if (filters.completed === 'pending' && task.completed) {
          return false;
        }
      }

      // Priority filter
      if (filters.priority !== 'all' && task.priority !== filters.priority) {
        return false;
      }

      // Category filter
      if (filters.category !== 'all' && (task.category ?? 'כללי') !== filters.category) {
        return false;
      }

      // Due date filter
      if (filters.dueDate !== 'all' && task.dueDate) {
        const today = new Date();
        const taskDue = new Date(task.dueDate);
        
        switch (filters.dueDate) {
          case 'overdue':
            if (taskDue >= today || task.completed) return false;
            break;
          case 'thisWeek':
            const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
            if (taskDue < today || taskDue > weekFromNow) return false;
            break;
          case 'thisMonth':
            const monthFromNow = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
            if (taskDue < today || taskDue > monthFromNow) return false;
            break;
        }
      }

      return true;
    });
  }, [tasks, filters]);

  const handleAddTask = () => {
    setEditingTask(null);
    setShowForm(true);
  };

  const handleEditTask = (id: string) => {
    setEditingTask(id);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const handleFilterChange = (newFilters: Partial<TaskFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleShowTemplate = () => {
    setShowTemplate(true);
  };

  const handleCloseTemplate = () => {
    setShowTemplate(false);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>טוען משימות...</p>
      </div>
    );
  }

  return (
    <div className="tasks-page">
      <div className="page-header">
        <h1>✅ משימות תכנון החתונה</h1>
        <p>עקבו אחר כל המשימות והכינו את החתונה המושלמת</p>
        <div className="header-actions">
          <button 
            className="btn btn-primary add-task-btn"
            onClick={handleAddTask}
          >
            ➕ הוסף משימה חדשה
          </button>
          <button 
            className="btn btn-secondary template-btn"
            onClick={handleShowTemplate}
          >
            📋 רשימת משימות לדוגמה
          </button>
        </div>
      </div>

      {/* Task Summary */}
      <TaskSummary tasks={filteredTasks} />

      {/* Filters */}
      <TaskFilters 
        filters={filters} 
        onFilterChange={handleFilterChange}
        tasks={tasks}
      />

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={handleCloseForm}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <TaskForm 
              editingId={editingTask}
              onClose={handleCloseForm}
            />
          </div>
        </div>
      )}

      {/* Wedding Template Modal */}
      {showTemplate && (
        <div className="modal-overlay" onClick={handleCloseTemplate}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <WeddingTemplate onClose={handleCloseTemplate} />
          </div>
        </div>
      )}

      {/* Tasks List */}
      <div className="tasks-section">
        <div className="section-header">
          <h2>רשימת משימות</h2>
          <div className="results-count">
            {filteredTasks.length} מתוך {tasks.length} משימות
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            {tasks.length === 0 ? (
              <>
                <div className="empty-icon">✅</div>
                <h3>התחילו לתכנן את החתונה שלכם</h3>
                <p>הוסיפו את המשימה הראשונה או השתמשו ברשימת המשימות לדוגמה</p>
                <div className="empty-actions">
                  <button 
                    className="btn btn-primary"
                    onClick={handleAddTask}
                  >
                    הוסף משימה ראשונה
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={handleShowTemplate}
                  >
                    צפה ברשימת דוגמה
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="empty-icon">🔍</div>
                <h3>לא נמצאו משימות</h3>
                <p>נסו לשנות את הפילטרים או להוסיף משימות חדשות</p>
                <button 
                  className="btn btn-secondary"
                  onClick={() => setFilters({
                    search: '',
                    completed: 'all',
                    priority: 'all',
                    category: 'all',
                    dueDate: 'all'
                  })}
                >
                  נקה פילטרים
                </button>
              </>
            )}
          </div>
        ) : (
          <TaskList 
            tasks={filteredTasks}
            onEdit={handleEditTask}
          />
        )}
      </div>
    </div>
  );
};

export default Tasks;