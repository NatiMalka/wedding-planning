import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { BudgetItem } from '../../contexts/DataContext';

interface ExpenseFormProps {
  editingId: string | null;
  onClose: () => void;
}

const BUDGET_CATEGORIES = [
  'אולם וקייטרינג',
  'צלם ווידאו',
  'תזמורת ודי.ג\'יי',
  'שמלה וחליפה',
  'עיצוב ופרחים',
  'הזמנות ומיתוג',
  'תכשיטים ואביזרים',
  'איפור ועיצוב שיער',
  'רכב והסעות',
  'מתנות לאורחים',
  'הוצאות נוספות'
];

const ExpenseForm: React.FC<ExpenseFormProps> = ({ editingId, onClose }) => {
  const { budgetItems, addBudgetItem, updateBudgetItem, deleteBudgetItem } = useData();
  
  const [formData, setFormData] = useState({
    category: '',
    supplier: '',
    amount: '',
    paid: false,
    paymentDate: '',
    dueDate: '',
    notes: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load existing item data if editing
  useEffect(() => {
    if (editingId) {
      const item = budgetItems.find(item => item.id === editingId);
      if (item) {
        setFormData({
          category: item.category,
          supplier: item.supplier,
          amount: item.amount.toString(),
          paid: item.paid,
          paymentDate: item.paymentDate ? item.paymentDate.toISOString().split('T')[0] : '',
          dueDate: item.dueDate ? item.dueDate.toISOString().split('T')[0] : '',
          notes: item.notes || ''
        });
      }
    }
  }, [editingId, budgetItems]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear error when user starts typing
    if (error) setError('');
  };

  const validateForm = () => {
    if (!formData.category) {
      setError('אנא בחרו קטגוריה');
      return false;
    }
    if (!formData.supplier.trim()) {
      setError('אנא הזינו שם ספק');
      return false;
    }
    if (!formData.amount || Number(formData.amount) <= 0) {
      setError('אנא הזינו סכום תקין');
      return false;
    }
    if (formData.paid && !formData.paymentDate) {
      setError('אנא הזינו תאריך תשלום עבור הוצאה ששולמה');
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
      // Build expense data object, only including defined values
      const expenseData: any = {
        category: formData.category,
        supplier: formData.supplier.trim(),
        amount: Number(formData.amount),
        paid: formData.paid,
        attachments: [] // Will be implemented later for file uploads
      };

      // Only add optional fields if they have values
      if (formData.paymentDate) {
        expenseData.paymentDate = new Date(formData.paymentDate);
      }
      
      if (formData.dueDate) {
        expenseData.dueDate = new Date(formData.dueDate);
      }
      
      if (formData.notes.trim()) {
        expenseData.notes = formData.notes.trim();
      }

      if (editingId) {
        await updateBudgetItem(editingId, expenseData);
      } else {
        await addBudgetItem(expenseData);
      }

      onClose();
    } catch (error: any) {
      setError('שגיאה בשמירת ההוצאה. אנא נסו שוב.');
      console.error('Error saving expense:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!editingId) return;
    
    const confirmed = window.confirm('האם אתם בטוחים שברצונכם למחוק הוצאה זו?');
    if (!confirmed) return;

    setLoading(true);
    try {
      await deleteBudgetItem(editingId);
      onClose();
    } catch (error) {
      setError('שגיאה במחיקת ההוצאה. אנא נסו שוב.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="expense-form">
      <div className="form-header">
        <h2>{editingId ? 'עריכת הוצאה' : 'הוצאה חדשה'}</h2>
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

      <form onSubmit={handleSubmit} className="expense-form-content">
        {/* Category */}
        <div className="form-group">
          <label htmlFor="category">קטגוריה *</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            required
          >
            <option value="">בחרו קטגוריה</option>
            {BUDGET_CATEGORIES.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Supplier */}
        <div className="form-group">
          <label htmlFor="supplier">שם הספק *</label>
          <input
            type="text"
            id="supplier"
            name="supplier"
            value={formData.supplier}
            onChange={handleInputChange}
            placeholder="לדוגמה: אולמי ירושלים"
            required
          />
        </div>

        {/* Amount */}
        <div className="form-group">
          <label htmlFor="amount">סכום *</label>
          <div className="currency-input">
            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              placeholder="0"
              min="0"
              step="1"
              required
            />
          </div>
        </div>

        {/* Payment Status */}
        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="paid"
              checked={formData.paid}
              onChange={handleInputChange}
            />
            <span className="checkmark"></span>
            ההוצאה שולמה
          </label>
        </div>

        {/* Payment Date (if paid) */}
        {formData.paid && (
          <div className="form-group">
            <label htmlFor="paymentDate">תאריך תשלום *</label>
            <input
              type="date"
              id="paymentDate"
              name="paymentDate"
              value={formData.paymentDate}
              onChange={handleInputChange}
              required
            />
          </div>
        )}

        {/* Due Date */}
        <div className="form-group">
          <label htmlFor="dueDate">תאריך יעד לתשלום</label>
          <input
            type="date"
            id="dueDate"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleInputChange}
          />
        </div>

        {/* Notes */}
        <div className="form-group">
          <label htmlFor="notes">הערות</label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            placeholder="הערות נוספות על ההוצאה..."
            rows={3}
          />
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
                editingId ? 'עדכן הוצאה' : 'הוסף הוצאה'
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
              🗑️ מחק הוצאה
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ExpenseForm;
