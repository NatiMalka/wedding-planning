import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { Task } from '../../contexts/DataContext';

interface TaskFormProps {
  editingId: string | null;
  onClose: () => void;
}

const TASK_CATEGORIES = [
  'כללי',
  'אולם ומקום',
  'קייטרינג ואוכל',
  'צילום ווידאו',
  'מוזיקה ובידור',
  'שמלה וחליפה',
  'עיצוב ופרחים',
  'הזמנות',
  'איפור ויופי',
  'תכשיטים',
  'רכב והסעות',
  'מתנות ומזכרות',
  'ירח דבש',
  'מסמכים ורישוי'
];

const TaskForm: React.FC<TaskFormProps> = ({ editingId, onClose }) => {
  const { tasks, addTask, updateTask, deleteTask } = useData();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    category: 'כללי'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load existing task data if editing
  useEffect(() => {
    if (editingId) {
      const task = tasks.find(task => task.id === editingId);
      if (task) {
        setFormData({
          title: task.title,
          description: task.description || '',
          dueDate: task.dueDate ? task.dueDate.toISOString().split('T')[0] : '',
          priority: task.priority,
          category: task.category ?? 'כללי'
        });
      }
    }
  }, [editingId, tasks]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (error) setError('');
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('אנא הזינו כותרת למשימה');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setError('');

    try {
      // Build task data object, only including defined values
      const taskData: any = {
        title: formData.title.trim(),
        priority: formData.priority,
        completed: false
      };

      // Only add optional fields if they have values
      if (formData.description.trim()) {
        taskData.description = formData.description.trim();
      }
      
      if (formData.dueDate) {
        taskData.dueDate = new Date(formData.dueDate);
      }
      
      if (formData.category) {
        taskData.category = formData.category;
      }

      if (editingId) {
        // For editing, preserve the completed status
        const existingTask = tasks.find(task => task.id === editingId);
        if (existingTask) {
          taskData.completed = existingTask.completed;
        }
        await updateTask(editingId, taskData);
      } else {
        await addTask(taskData);
      }

      onClose();
    } catch (error: any) {
      setError('שגיאה בשמירת המשימה. אנא נסו שוב.');
      console.error('Error saving task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!editingId) return;
    
    const confirmed = window.confirm('האם אתם בטוחים שברצונכם למחוק משימה זו?');
    if (!confirmed) return;

    setLoading(true);
    try {
      await deleteTask(editingId);
      onClose();
    } catch (error) {
      setError('שגיאה במחיקת המשימה. אנא נסו שוב.');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ff4757';
      case 'medium': return '#ffa502';
      case 'low': return '#2ed573';
      default: return '#666';
    }
  };

  return (
    <div className="task-form">
      <div className="form-header">
        <h2>{editingId ? 'עריכת משימה' : 'משימה חדשה'}</h2>
        <button 
          className="close-btn"
          onClick={onClose}
          disabled={loading}
        >
          ✕
        </button>
      </div>

      {error && (
        <div className="notification notification-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="task-form-content">
        {/* Task Title */}
        <div className="form-group">
          <label htmlFor="title">כותרת המשימה *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="לדוגמה: הזמנת אולם חתונות"
            required
          />
        </div>

        {/* Task Description */}
        <div className="form-group">
          <label htmlFor="description">תיאור המשימה</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="פרטים נוספים על המשימה, הערות, דברים לזכור..."
            rows={4}
          />
        </div>

        <div className="form-row">
          {/* Due Date */}
          <div className="form-group">
            <label htmlFor="dueDate">תאריך יעד</label>
            <input
              type="date"
              id="dueDate"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleInputChange}
            />
            <small className="field-hint">
              תאריך שבו צריך להשלים את המשימה
            </small>
          </div>

          {/* Priority */}
          <div className="form-group">
            <label htmlFor="priority">דחיפות</label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleInputChange}
            >
              <option value="low">נמוכה 🟢</option>
              <option value="medium">בינונית 🟡</option>
              <option value="high">גבוהה 🔴</option>
            </select>
            <small className="field-hint">
              עד כמה דחופה המשימה
            </small>
          </div>
        </div>

        {/* Category */}
        <div className="form-group">
          <label htmlFor="category">קטגוריה</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
          >
            {TASK_CATEGORIES.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <small className="field-hint">
            קטגוריה לארגון המשימות
          </small>
        </div>

        {/* Preview */}
        <div className="task-preview">
          <h4>תצוגה מקדימה:</h4>
          <div className="preview-card">
            <div className="preview-header">
              <span className="preview-title">{formData.title || 'כותרת המשימה'}</span>
              <span 
                className="preview-priority"
                style={{ backgroundColor: getPriorityColor(formData.priority) }}
              >
                {formData.priority === 'high' ? 'דחוף' : 
                 formData.priority === 'medium' ? 'בינוני' : 'נמוך'}
              </span>
            </div>
            {formData.description && (
              <div className="preview-description">{formData.description}</div>
            )}
            <div className="preview-footer">
              <span className="preview-category">📋 {formData.category}</span>
              {formData.dueDate && (
                <span className="preview-due">
                  📅 {new Date(formData.dueDate).toLocaleDateString('he-IL')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="form-actions">
          <div className="primary-actions">
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <span className="flex-center">
                  <div className="spinner"></div>
                  שומר...
                </span>
              ) : (
                editingId ? 'עדכן משימה' : 'הוסף משימה'
              )}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              ביטול
            </button>
          </div>
          
          {editingId && (
            <button 
              type="button" 
              className="btn btn-danger delete-btn"
              onClick={handleDelete}
              disabled={loading}
            >
              🗑️ מחק משימה
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default TaskForm;
