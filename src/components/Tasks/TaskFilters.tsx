import React from 'react';
import { Task } from '../../contexts/DataContext';

interface TaskFiltersProps {
  filters: {
    search: string;
    completed: string;
    priority: string;
    category: string;
    dueDate: string;
  };
  onFilterChange: (filters: any) => void;
  tasks: Task[];
}

const TaskFilters: React.FC<TaskFiltersProps> = ({ filters, onFilterChange, tasks }) => {
  const handleFilterChange = (key: string, value: any) => {
    onFilterChange({ [key]: value });
  };

  const clearAllFilters = () => {
    onFilterChange({
      search: '',
      completed: 'all',
      priority: 'all',
      category: 'all',
      dueDate: 'all'
    });
  };

  const hasActiveFilters = () => {
    return (
      filters.search !== '' ||
      filters.completed !== 'all' ||
      filters.priority !== 'all' ||
      filters.category !== 'all' ||
      filters.dueDate !== 'all'
    );
  };

  // Get unique categories from tasks
  const uniqueCategories = Array.from(new Set(tasks.map(task => task.category).filter((category): category is string => Boolean(category)))).sort();

  // Count tasks for each filter option
  const getCompletionStatusCount = (status: string) => {
    if (status === 'all') return tasks.length;
    if (status === 'completed') return tasks.filter(task => task.completed).length;
    if (status === 'pending') return tasks.filter(task => !task.completed).length;
    return 0;
  };

  const getPriorityCount = (priority: string) => {
    if (priority === 'all') return tasks.length;
    return tasks.filter(task => task.priority === priority).length;
  };

  const getCategoryCount = (category: string) => {
    if (category === 'all') return tasks.length;
    return tasks.filter(task => task.category === category).length;
  };

  const getDueDateCount = (dateFilter: string) => {
    if (dateFilter === 'all') return tasks.length;
    
    const today = new Date();
    
    switch (dateFilter) {
      case 'overdue':
        return tasks.filter(task => 
          !task.completed && 
          task.dueDate && 
          new Date(task.dueDate) < today
        ).length;
      case 'thisWeek':
        const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        return tasks.filter(task =>
          task.dueDate &&
          new Date(task.dueDate) >= today &&
          new Date(task.dueDate) <= weekFromNow
        ).length;
      case 'thisMonth':
        const monthFromNow = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
        return tasks.filter(task =>
          task.dueDate &&
          new Date(task.dueDate) >= today &&
          new Date(task.dueDate) <= monthFromNow
        ).length;
      default:
        return 0;
    }
  };

  return (
    <div className="task-filters">
      <div className="filters-header">
        <h3>🔍 פילטרים</h3>
        {hasActiveFilters() && (
          <button 
            className="btn btn-secondary btn-sm clear-filters"
            onClick={clearAllFilters}
          >
            נקה הכל
          </button>
        )}
      </div>

      <div className="filters-content">
        <div className="grid grid-2">
          {/* Search Filter */}
          <div className="filter-group">
            <label htmlFor="search-filter">חיפוש</label>
            <input
              type="text"
              id="search-filter"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="חפש בכותרת או תיאור..."
            />
          </div>

          {/* Completion Status Filter */}
          <div className="filter-group">
            <label htmlFor="completed-filter">סטטוס השלמה</label>
            <select
              id="completed-filter"
              value={filters.completed}
              onChange={(e) => handleFilterChange('completed', e.target.value)}
            >
              <option value="all">הכל ({getCompletionStatusCount('all')})</option>
              <option value="pending">ממתינות ({getCompletionStatusCount('pending')})</option>
              <option value="completed">הושלמו ({getCompletionStatusCount('completed')})</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="filter-group">
            <label htmlFor="priority-filter">דחיפות</label>
            <select
              id="priority-filter"
              value={filters.priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
            >
              <option value="all">הכל ({getPriorityCount('all')})</option>
              <option value="high">🔴 דחוף ({getPriorityCount('high')})</option>
              <option value="medium">🟡 בינוני ({getPriorityCount('medium')})</option>
              <option value="low">🟢 נמוך ({getPriorityCount('low')})</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="filter-group">
            <label htmlFor="category-filter">קטגוריה</label>
            <select
              id="category-filter"
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="all">כל הקטגוריות ({getCategoryCount('all')})</option>
              {uniqueCategories.map(category => (
                <option key={category} value={category}>
                  {category} ({getCategoryCount(category)})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Due Date Filter Row */}
        <div className="filter-group full-width">
          <label htmlFor="due-date-filter">תאריך יעד</label>
          <select
            id="due-date-filter"
            value={filters.dueDate}
            onChange={(e) => handleFilterChange('dueDate', e.target.value)}
          >
            <option value="all">כל התאריכים ({getDueDateCount('all')})</option>
            <option value="overdue">🚨 באיחור ({getDueDateCount('overdue')})</option>
            <option value="thisWeek">📅 השבוע ({getDueDateCount('thisWeek')})</option>
            <option value="thisMonth">🗓️ החודש ({getDueDateCount('thisMonth')})</option>
          </select>
        </div>

        {/* Quick Filter Buttons */}
        <div className="quick-filters">
          <span className="quick-filters-label">פילטר מהיר:</span>
          <div className="quick-filter-buttons">
            <button 
              className={`quick-filter-btn ${filters.completed === 'pending' ? 'active' : ''}`}
              onClick={() => handleFilterChange('completed', filters.completed === 'pending' ? 'all' : 'pending')}
            >
              ⏳ משימות פתוחות ({getCompletionStatusCount('pending')})
            </button>
            
            <button 
              className={`quick-filter-btn ${filters.priority === 'high' ? 'active' : ''}`}
              onClick={() => handleFilterChange('priority', filters.priority === 'high' ? 'all' : 'high')}
            >
              🔴 דחופות ({getPriorityCount('high')})
            </button>

            <button 
              className={`quick-filter-btn ${filters.dueDate === 'overdue' ? 'active' : ''}`}
              onClick={() => handleFilterChange('dueDate', filters.dueDate === 'overdue' ? 'all' : 'overdue')}
            >
              🚨 באיחור ({getDueDateCount('overdue')})
            </button>

            <button 
              className={`quick-filter-btn ${filters.dueDate === 'thisWeek' ? 'active' : ''}`}
              onClick={() => handleFilterChange('dueDate', filters.dueDate === 'thisWeek' ? 'all' : 'thisWeek')}
            >
              📅 השבוע ({getDueDateCount('thisWeek')})
            </button>

            <button 
              className={`quick-filter-btn ${filters.completed === 'completed' ? 'active' : ''}`}
              onClick={() => handleFilterChange('completed', filters.completed === 'completed' ? 'all' : 'completed')}
            >
              ✅ הושלמו ({getCompletionStatusCount('completed')})
            </button>
          </div>
        </div>

        {/* Active Filters Summary */}
        {hasActiveFilters() && (
          <div className="active-filters">
            <span className="active-filters-label">פילטרים פעילים:</span>
            <div className="active-filter-tags">
              {filters.search && (
                <span className="filter-tag">
                  חיפוש: {filters.search}
                  <button onClick={() => handleFilterChange('search', '')}>✕</button>
                </span>
              )}
              
              {filters.completed !== 'all' && (
                <span className="filter-tag">
                  סטטוס: {filters.completed === 'completed' ? 'הושלמו' : 'ממתינות'}
                  <button onClick={() => handleFilterChange('completed', 'all')}>✕</button>
                </span>
              )}
              
              {filters.priority !== 'all' && (
                <span className="filter-tag">
                  דחיפות: {
                    filters.priority === 'high' ? 'דחוף' :
                    filters.priority === 'medium' ? 'בינוני' :
                    filters.priority === 'low' ? 'נמוך' : filters.priority
                  }
                  <button onClick={() => handleFilterChange('priority', 'all')}>✕</button>
                </span>
              )}
              
              {filters.category !== 'all' && (
                <span className="filter-tag">
                  קטגוריה: {filters.category}
                  <button onClick={() => handleFilterChange('category', 'all')}>✕</button>
                </span>
              )}
              
              {filters.dueDate !== 'all' && (
                <span className="filter-tag">
                  יעד: {
                    filters.dueDate === 'overdue' ? 'באיחור' :
                    filters.dueDate === 'thisWeek' ? 'השבוע' :
                    filters.dueDate === 'thisMonth' ? 'החודש' : filters.dueDate
                  }
                  <button onClick={() => handleFilterChange('dueDate', 'all')}>✕</button>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Statistics Summary */}
        <div className="filter-stats">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">{tasks.length}</span>
              <span className="stat-label">סה"כ משימות</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{getCompletionStatusCount('pending')}</span>
              <span className="stat-label">ממתינות</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{getPriorityCount('high')}</span>
              <span className="stat-label">דחופות</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{getDueDateCount('overdue')}</span>
              <span className="stat-label">באיחור</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskFilters;
