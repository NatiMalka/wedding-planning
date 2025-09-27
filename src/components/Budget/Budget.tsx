import React, { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import BudgetSummary from './BudgetSummary';
import ExpenseForm from './ExpenseForm';
import ExpenseList from './ExpenseList';
import BudgetFilters from './BudgetFilters';
import './Budget.css';

export interface BudgetFilters {
  category: string;
  supplier: string;
  paid: string; // 'all' | 'paid' | 'unpaid'
  dateRange: {
    start: string;
    end: string;
  };
}

interface BudgetProps {
  userProfile?: any;
}

const Budget: React.FC<BudgetProps> = ({ userProfile }) => {
  const { budgetItems, loading } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [filters, setFilters] = useState<BudgetFilters>({
    category: 'all',
    supplier: '',
    paid: 'all',
    dateRange: { start: '', end: '' }
  });

  // Filter budget items based on current filters
  const filteredItems = useMemo(() => {
    return budgetItems.filter(item => {
      // Category filter
      if (filters.category !== 'all' && item.category !== filters.category) {
        return false;
      }

      // Supplier filter
      if (filters.supplier && !item.supplier.toLowerCase().includes(filters.supplier.toLowerCase())) {
        return false;
      }

      // Payment status filter
      if (filters.paid === 'paid' && !item.paid) {
        return false;
      }
      if (filters.paid === 'unpaid' && item.paid) {
        return false;
      }

      // Date range filter
      if (filters.dateRange.start) {
        const itemDate = item.dueDate || item.createdAt;
        const startDate = new Date(filters.dateRange.start);
        if (itemDate < startDate) {
          return false;
        }
      }

      if (filters.dateRange.end) {
        const itemDate = item.dueDate || item.createdAt;
        const endDate = new Date(filters.dateRange.end);
        if (itemDate > endDate) {
          return false;
        }
      }

      return true;
    });
  }, [budgetItems, filters]);

  const handleAddExpense = () => {
    setEditingItem(null);
    setShowForm(true);
  };

  const handleEditExpense = (id: string) => {
    setEditingItem(id);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingItem(null);
  };

  const handleFilterChange = (newFilters: Partial<BudgetFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>טוען נתוני תקציב...</p>
      </div>
    );
  }

  return (
    <div className="budget-page">
      <div className="page-header">
        <h1>💰 תקציב והוצאות</h1>
        <p>נהלו את התקציב שלכם ועקבו אחר ההוצאות בזמן אמת</p>
        <button 
          className="btn btn-primary add-expense-btn"
          onClick={handleAddExpense}
        >
          ➕ הוסף הוצאה חדשה
        </button>
      </div>

      {/* Budget Summary */}
      <BudgetSummary budgetItems={filteredItems} userProfile={userProfile} />

      {/* Filters */}
      <BudgetFilters 
        filters={filters} 
        onFilterChange={handleFilterChange}
        budgetItems={budgetItems}
      />

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={handleCloseForm}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <ExpenseForm 
              editingId={editingItem}
              onClose={handleCloseForm}
            />
          </div>
        </div>
      )}

      {/* Expenses List */}
      <div className="expenses-section">
        <div className="section-header">
          <h2>רשימת הוצאות</h2>
          <div className="results-count">
            {filteredItems.length} מתוך {budgetItems.length} הוצאות
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="empty-state">
            {budgetItems.length === 0 ? (
              <>
                <div className="empty-icon">💰</div>
                <h3>התחילו לנהל את התקציב שלכם</h3>
                <p>הוסיפו את ההוצאה הראשונה שלכם לחתונה</p>
                <button 
                  className="btn btn-primary"
                  onClick={handleAddExpense}
                >
                  הוסף הוצאה ראשונה
                </button>
              </>
            ) : (
              <>
                <div className="empty-icon">🔍</div>
                <h3>לא נמצאו הוצאות</h3>
                <p>נסו לשנות את הפילטרים או להוסיף הוצאות חדשות</p>
                <button 
                  className="btn btn-secondary"
                  onClick={() => setFilters({
                    category: 'all',
                    supplier: '',
                    paid: 'all',
                    dateRange: { start: '', end: '' }
                  })}
                >
                  נקה פילטרים
                </button>
              </>
            )}
          </div>
        ) : (
          <ExpenseList 
            items={filteredItems}
            onEdit={handleEditExpense}
          />
        )}
      </div>
    </div>
  );
};

export default Budget;