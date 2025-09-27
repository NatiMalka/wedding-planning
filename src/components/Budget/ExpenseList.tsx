import React, { useState } from 'react';
import { BudgetItem } from '../../contexts/DataContext';
import { useData } from '../../contexts/DataContext';

interface ExpenseListProps {
  items: BudgetItem[];
  onEdit: (id: string) => void;
}

const ExpenseList: React.FC<ExpenseListProps> = ({ items, onEdit }) => {
  const { updateBudgetItem } = useData();
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'supplier' | 'category'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const formatCurrency = (amount: number) => {
    // Ensure we're working with a proper number and format it properly
    const numAmount = Math.round(amount * 100) / 100; // Round to 2 decimal places
    return `₪${numAmount.toLocaleString('he-IL', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2 
    })}`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('he-IL');
  };

  const getStatusBadge = (item: BudgetItem) => {
    if (item.paid) {
      return <span className="status-badge paid">✅ שולם</span>;
    }
    
    if (item.dueDate) {
      const today = new Date();
      const dueDate = new Date(item.dueDate);
      
      if (dueDate < today) {
        return <span className="status-badge overdue">🚨 באיחור</span>;
      } else {
        const daysLeft = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (daysLeft <= 7) {
          return <span className="status-badge urgent">⚠️ דחוף ({daysLeft} ימים)</span>;
        }
        return <span className="status-badge pending">⏳ ממתין</span>;
      }
    }
    
    return <span className="status-badge pending">⏳ ממתין</span>;
  };

  const sortedItems = React.useMemo(() => {
    const sorted = [...items].sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'date':
          aValue = a.dueDate || a.createdAt;
          bValue = b.dueDate || b.createdAt;
          break;
        case 'amount':
          aValue = a.amount;
          bValue = b.amount;
          break;
        case 'supplier':
          aValue = a.supplier.toLowerCase();
          bValue = b.supplier.toLowerCase();
          break;
        case 'category':
          aValue = a.category.toLowerCase();
          bValue = b.category.toLowerCase();
          break;
        default:
          return 0;
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    
    return sorted;
  }, [items, sortBy, sortOrder]);

  const handleSort = (newSortBy: typeof sortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  const togglePaymentStatus = async (item: BudgetItem) => {
    try {
      const updatedData: any = {
        paid: !item.paid
      };
      
      if (!item.paid) {
        // If marking as paid, set payment date to today
        updatedData.paymentDate = new Date();
      }
      // Note: When marking as unpaid, we don't include paymentDate field
      // Firebase will keep the existing value, which is fine for history
      
      await updateBudgetItem(item.id, updatedData);
    } catch (error) {
      console.error('Error updating payment status:', error);
    }
  };

  const getSortIcon = (column: typeof sortBy) => {
    if (sortBy !== column) return '↕️';
    return sortOrder === 'asc' ? '↗️' : '↘️';
  };

  return (
    <div className="expense-list">
      {/* Sort Controls */}
      <div className="sort-controls">
        <label>מיון לפי:</label>
        <div className="sort-buttons">
          <button 
            className={`sort-btn ${sortBy === 'date' ? 'active' : ''}`}
            onClick={() => handleSort('date')}
          >
            תאריך {getSortIcon('date')}
          </button>
          <button 
            className={`sort-btn ${sortBy === 'amount' ? 'active' : ''}`}
            onClick={() => handleSort('amount')}
          >
            סכום {getSortIcon('amount')}
          </button>
          <button 
            className={`sort-btn ${sortBy === 'supplier' ? 'active' : ''}`}
            onClick={() => handleSort('supplier')}
          >
            ספק {getSortIcon('supplier')}
          </button>
          <button 
            className={`sort-btn ${sortBy === 'category' ? 'active' : ''}`}
            onClick={() => handleSort('category')}
          >
            קטגוריה {getSortIcon('category')}
          </button>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="desktop-view">
        <table className="expenses-table">
          <thead>
            <tr>
              <th>סטטוס</th>
              <th>ספק</th>
              <th>קטגוריה</th>
              <th>סכום</th>
              <th>תאריך יעד</th>
              <th>תאריך תשלום</th>
              <th>פעולות</th>
            </tr>
          </thead>
          <tbody>
            {sortedItems.map(item => (
              <tr key={item.id} className={`expense-row ${item.paid ? 'paid' : 'unpaid'}`}>
                <td>
                  <div className="status-cell">
                    {getStatusBadge(item)}
                    <button 
                      className="payment-toggle"
                      onClick={() => togglePaymentStatus(item)}
                      title={item.paid ? 'סמן כלא שולם' : 'סמן כשולם'}
                    >
                      {item.paid ? '✅' : '⭕'}
                    </button>
                  </div>
                </td>
                <td>
                  <div className="supplier-cell">
                    <strong>{item.supplier}</strong>
                    {item.notes && (
                      <div className="notes-preview" title={item.notes}>
                        📝 {item.notes.substring(0, 30)}
                        {item.notes.length > 30 && '...'}
                      </div>
                    )}
                  </div>
                </td>
                <td>
                  <span className="category-tag">{item.category}</span>
                </td>
                <td>
                  <span className="amount">{formatCurrency(item.amount)}</span>
                </td>
                <td>
                  {item.dueDate ? formatDate(item.dueDate) : '-'}
                </td>
                <td>
                  {item.paymentDate ? formatDate(item.paymentDate) : '-'}
                </td>
                <td>
                  <div className="actions-cell">
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => onEdit(item.id)}
                    >
                      ✏️ ערוך
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="mobile-view">
        {sortedItems.map(item => (
          <div key={item.id} className={`expense-card ${item.paid ? 'paid' : 'unpaid'}`}>
            <div className="card-header">
              <div className="supplier-info">
                <h3>{item.supplier}</h3>
                <span className="category-tag">{item.category}</span>
              </div>
              <div className="amount-info">
                <span className="amount">{formatCurrency(item.amount)}</span>
                {getStatusBadge(item)}
              </div>
            </div>
            
            <div className="card-content">
              {item.dueDate && (
                <div className="info-row">
                  <span className="label">תאריך יעד:</span>
                  <span className="value">{formatDate(item.dueDate)}</span>
                </div>
              )}
              
              {item.paymentDate && (
                <div className="info-row">
                  <span className="label">תאריך תשלום:</span>
                  <span className="value">{formatDate(item.paymentDate)}</span>
                </div>
              )}
              
              {item.notes && (
                <div className="info-row notes">
                  <span className="label">הערות:</span>
                  <span className="value">{item.notes}</span>
                </div>
              )}
            </div>
            
            <div className="card-actions">
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => onEdit(item.id)}
              >
                ✏️ ערוך
              </button>
              <button 
                className="payment-toggle-btn"
                onClick={() => togglePaymentStatus(item)}
              >
                {item.paid ? '❌ סמן כלא שולם' : '✅ סמן כשולם'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExpenseList;
