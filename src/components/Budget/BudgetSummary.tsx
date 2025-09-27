import React from 'react';
import { BudgetItem } from '../../contexts/DataContext';

interface BudgetSummaryProps {
  budgetItems: BudgetItem[];
  userProfile?: any;
}

const BudgetSummary: React.FC<BudgetSummaryProps> = ({ budgetItems, userProfile }) => {
  // Calculate summary statistics
  const profileBudget = userProfile?.totalBudget || 0;
  const expensesTotal = budgetItems.reduce((sum, item) => sum + item.amount, 0);
  const totalBudget = profileBudget > 0 ? profileBudget : expensesTotal;
  const totalExpenses = budgetItems.reduce((sum, item) => sum + item.amount, 0);
  const remaining = totalBudget - totalExpenses;
  
  const expensePercentage = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;
  
  // Get overdue payments
  const today = new Date();
  const overdueItems = budgetItems.filter(item => 
    !item.paid && 
    item.dueDate && 
    new Date(item.dueDate) < today
  );

  const formatCurrency = (amount: number) => {
    // Ensure we're working with a proper number and format it properly
    const numAmount = Math.round(amount * 100) / 100; // Round to 2 decimal places
    return `₪${numAmount.toLocaleString('he-IL', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2 
    })}`;
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return '#ff4757';
    if (percentage >= 70) return '#ffa502';
    return '#2ed573';
  };

  return (
    <div className="budget-summary">
      {/* Simplified Budget Overview */}
      <div className="budget-simple-card">
        <div className="card-header">
          <h3>תקציב החתונה</h3>
          <span className="card-icon">💰</span>
        </div>
        <div className="budget-simple-content">
          <div className="budget-total">
            <span className="label">תקציב כולל:</span>
            <span className="value">{formatCurrency(totalBudget)}</span>
          </div>
          <div className="budget-spent">
            <span className="label">הוצאות עד כה:</span>
            <span className="value">{formatCurrency(totalExpenses)}</span>
          </div>
          <div className="budget-remaining">
            <span className="label">נותר:</span>
            <span className="value">{formatCurrency(remaining)}</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      {overdueItems.length > 0 && (
        <div className="overdue-alert">
          <div className="alert-content">
            <span className="alert-icon">⚠️</span>
            <div className="alert-text">
              <strong>תשומת לב:</strong> יש לכם {overdueItems.length} תשלומים באיחור
            </div>
            <div className="overdue-items">
              {overdueItems.slice(0, 3).map(item => (
                <div key={item.id} className="overdue-item">
                  <span className="supplier">{item.supplier}</span>
                  <span className="amount">{formatCurrency(item.amount)}</span>
                </div>
              ))}
              {overdueItems.length > 3 && (
                <div className="more-items">
                  ועוד {overdueItems.length - 3} תשלומים...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default BudgetSummary;
