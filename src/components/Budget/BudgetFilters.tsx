import React from 'react';
import { BudgetItem } from '../../contexts/DataContext';

interface BudgetFiltersProps {
  filters: {
    category: string;
    supplier: string;
    paid: string;
    dateRange: {
      start: string;
      end: string;
    };
  };
  onFilterChange: (filters: any) => void;
  budgetItems: BudgetItem[];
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

const BudgetFilters: React.FC<BudgetFiltersProps> = ({ filters, onFilterChange, budgetItems }) => {
  const handleFilterChange = (key: string, value: any) => {
    onFilterChange({ [key]: value });
  };

  const handleDateRangeChange = (key: 'start' | 'end', value: string) => {
    onFilterChange({
      dateRange: {
        ...filters.dateRange,
        [key]: value
      }
    });
  };

  const clearAllFilters = () => {
    onFilterChange({
      category: 'all',
      supplier: '',
      paid: 'all',
      dateRange: { start: '', end: '' }
    });
  };

  const hasActiveFilters = () => {
    return (
      filters.category !== 'all' ||
      filters.supplier !== '' ||
      filters.paid !== 'all' ||
      filters.dateRange.start !== '' ||
      filters.dateRange.end !== ''
    );
  };

  // Get unique suppliers for filter dropdown
  const uniqueSuppliers = Array.from(new Set(budgetItems.map(item => item.supplier))).sort();

  // Count items for each filter option
  const getCategoryCount = (category: string) => {
    if (category === 'all') return budgetItems.length;
    return budgetItems.filter(item => item.category === category).length;
  };

  const getPaymentStatusCount = (status: string) => {
    if (status === 'all') return budgetItems.length;
    if (status === 'paid') return budgetItems.filter(item => item.paid).length;
    if (status === 'unpaid') return budgetItems.filter(item => !item.paid).length;
    return 0;
  };

  return (
    <div className="budget-filters">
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
          {/* Category Filter */}
          <div className="filter-group">
            <label htmlFor="category-filter">קטגוריה</label>
            <select
              id="category-filter"
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="all">כל הקטגוריות ({getCategoryCount('all')})</option>
              {BUDGET_CATEGORIES.map(category => {
                const count = getCategoryCount(category);
                return count > 0 ? (
                  <option key={category} value={category}>
                    {category} ({count})
                  </option>
                ) : null;
              })}
            </select>
          </div>

          {/* Supplier Filter */}
          <div className="filter-group">
            <label htmlFor="supplier-filter">ספק</label>
            <input
              type="text"
              id="supplier-filter"
              value={filters.supplier}
              onChange={(e) => handleFilterChange('supplier', e.target.value)}
              placeholder="חפש לפי שם ספק..."
              list="suppliers-list"
            />
            <datalist id="suppliers-list">
              {uniqueSuppliers.map(supplier => (
                <option key={supplier} value={supplier} />
              ))}
            </datalist>
          </div>

          {/* Payment Status Filter */}
          <div className="filter-group">
            <label htmlFor="paid-filter">סטטוס תשלום</label>
            <select
              id="paid-filter"
              value={filters.paid}
              onChange={(e) => handleFilterChange('paid', e.target.value)}
            >
              <option value="all">הכל ({getPaymentStatusCount('all')})</option>
              <option value="paid">שולם ({getPaymentStatusCount('paid')})</option>
              <option value="unpaid">לא שולם ({getPaymentStatusCount('unpaid')})</option>
            </select>
          </div>

          {/* Date Range Filter */}
          <div className="filter-group">
            <label>טווח תאריכים</label>
            <div className="date-range">
              <input
                type="date"
                value={filters.dateRange.start}
                onChange={(e) => handleDateRangeChange('start', e.target.value)}
                placeholder="מתאריך"
              />
              <span className="date-separator">עד</span>
              <input
                type="date"
                value={filters.dateRange.end}
                onChange={(e) => handleDateRangeChange('end', e.target.value)}
                placeholder="עד תאריך"
              />
            </div>
          </div>
        </div>

        {/* Quick Filter Buttons */}
        <div className="quick-filters">
          <span className="quick-filters-label">פילטר מהיר:</span>
          <div className="quick-filter-buttons">
            <button 
              className={`quick-filter-btn ${filters.paid === 'unpaid' ? 'active' : ''}`}
              onClick={() => handleFilterChange('paid', filters.paid === 'unpaid' ? 'all' : 'unpaid')}
            >
              ⏳ לא שולם ({getPaymentStatusCount('unpaid')})
            </button>
            
            <button 
              className={`quick-filter-btn ${filters.paid === 'paid' ? 'active' : ''}`}
              onClick={() => handleFilterChange('paid', filters.paid === 'paid' ? 'all' : 'paid')}
            >
              ✅ שולם ({getPaymentStatusCount('paid')})
            </button>

            {/* Overdue Filter */}
            <button 
              className="quick-filter-btn overdue"
              onClick={() => {
                const today = new Date().toISOString().split('T')[0];
                handleDateRangeChange('end', today);
                handleFilterChange('paid', 'unpaid');
              }}
            >
              🚨 באיחור
            </button>

            {/* This Month Filter */}
            <button 
              className="quick-filter-btn"
              onClick={() => {
                const now = new Date();
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
                const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
                onFilterChange({
                  dateRange: {
                    start: startOfMonth,
                    end: endOfMonth
                  }
                });
              }}
            >
              📅 החודש
            </button>
          </div>
        </div>

        {/* Active Filters Summary */}
        {hasActiveFilters() && (
          <div className="active-filters">
            <span className="active-filters-label">פילטרים פעילים:</span>
            <div className="active-filter-tags">
              {filters.category !== 'all' && (
                <span className="filter-tag">
                  קטגוריה: {filters.category}
                  <button onClick={() => handleFilterChange('category', 'all')}>✕</button>
                </span>
              )}
              
              {filters.supplier && (
                <span className="filter-tag">
                  ספק: {filters.supplier}
                  <button onClick={() => handleFilterChange('supplier', '')}>✕</button>
                </span>
              )}
              
              {filters.paid !== 'all' && (
                <span className="filter-tag">
                  סטטוס: {filters.paid === 'paid' ? 'שולם' : 'לא שולם'}
                  <button onClick={() => handleFilterChange('paid', 'all')}>✕</button>
                </span>
              )}
              
              {(filters.dateRange.start || filters.dateRange.end) && (
                <span className="filter-tag">
                  תאריכים: {filters.dateRange.start || '...'} - {filters.dateRange.end || '...'}
                  <button onClick={() => onFilterChange({ dateRange: { start: '', end: '' } })}>✕</button>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BudgetFilters;
