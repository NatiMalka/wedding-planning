import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { BudgetItem } from '../../contexts/DataContext';

interface BudgetChartProps {
  budgetItems: BudgetItem[];
}

const BudgetChart: React.FC<BudgetChartProps> = ({ budgetItems }) => {
  // Group expenses by category
  const categoryData = budgetItems.reduce((acc, item) => {
    const existing = acc.find(cat => cat.name === item.category);
    if (existing) {
      existing.value += item.amount;
      existing.paid += item.paid ? item.amount : 0;
    } else {
      acc.push({
        name: item.category,
        value: item.amount,
        paid: item.paid ? item.amount : 0
      });
    }
    return acc;
  }, [] as { name: string; value: number; paid: number }[]);

  // Colors for different categories
  const COLORS = [
    '#FFD700', // Gold
    '#FFA500', // Orange
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#45B7D1', // Blue
    '#96CEB4', // Green
    '#FFEAA7', // Light Yellow
    '#DDA0DD'  // Plum
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="chart-tooltip">
          <p className="tooltip-label">{data.name}</p>
          <p className="tooltip-value">
            סכום: ₪{data.value.toLocaleString('he-IL')}
          </p>
          <p className="tooltip-paid">
            שולם: ₪{data.paid.toLocaleString('he-IL')}
          </p>
        </div>
      );
    }
    return null;
  };

  const renderLabel = (entry: any) => {
    const percent = ((entry.value / categoryData.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1);
    return `${percent}%`;
  };

  if (categoryData.length === 0) {
    return (
      <div className="chart-card">
        <div className="chart-header">
          <h3>פילוח תקציב לפי קטגוריה</h3>
        </div>
        <div className="empty-chart">
          <div className="empty-icon">📊</div>
          <p>אין נתוני תקציב עדיין</p>
          <a href="/budget" className="btn btn-primary">הוסף הוצאה ראשונה</a>
        </div>
      </div>
    );
  }

  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3>פילוח תקציב לפי קטגוריה</h3>
        <p className="chart-subtitle">
          סה"כ: ₪{categoryData.reduce((sum, item) => sum + item.value, 0).toLocaleString('he-IL')}
        </p>
      </div>
      <div className="chart-content">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderLabel}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {categoryData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]} 
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              wrapperStyle={{ fontSize: '14px', direction: 'rtl' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      {/* Category Summary */}
      <div className="category-summary">
        {categoryData.map((category, index) => (
          <div key={category.name} className="category-item">
            <div 
              className="category-color"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <div className="category-info">
              <span className="category-name">{category.name}</span>
              <span className="category-amount">
                ₪{category.value.toLocaleString('he-IL')}
              </span>
            </div>
            <div className="category-status">
              {category.paid === category.value ? (
                <span className="status-paid">✅ שולם</span>
              ) : category.paid > 0 ? (
                <span className="status-partial">⏳ חלקי</span>
              ) : (
                <span className="status-unpaid">❌ לא שולם</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BudgetChart;
