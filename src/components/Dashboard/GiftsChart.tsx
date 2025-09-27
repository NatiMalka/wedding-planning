import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface GiftsChartProps {
  expectedGifts: number;
  actualGifts: number;
}

const GiftsChart: React.FC<GiftsChartProps> = ({ expectedGifts, actualGifts }) => {
  const data = [
    {
      name: 'מתנות צפויות',
      amount: expectedGifts,
      type: 'expected'
    },
    {
      name: 'מתנות שהתקבלו',
      amount: actualGifts,
      type: 'actual'
    }
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="tooltip-label">{label}</p>
          <p className="tooltip-value">
            ₪{payload[0].value.toLocaleString('he-IL')}
          </p>
        </div>
      );
    }
    return null;
  };

  const difference = actualGifts - expectedGifts;
  const percentage = expectedGifts > 0 ? ((actualGifts / expectedGifts) * 100) : 0;

  if (expectedGifts === 0 && actualGifts === 0) {
    return (
      <div className="chart-card">
        <div className="chart-header">
          <h3>השוואת מתנות</h3>
        </div>
        <div className="empty-chart">
          <div className="empty-icon">🎁</div>
          <p>אין נתוני מתנות עדיין</p>
          <a href="/guests" className="btn btn-primary">הוסף אורח ראשון</a>
        </div>
      </div>
    );
  }

  return (
    <div className="chart-card">
      <div className="chart-header">
        <h3>השוואת מתנות צפויות מול בפועל</h3>
        <div className="gifts-summary">
          <div className={`difference-indicator ${difference >= 0 ? 'positive' : 'negative'}`}>
            <span className="difference-amount">
              {difference >= 0 ? '+' : ''}₪{difference.toLocaleString('he-IL')}
            </span>
            <span className="difference-label">
              {difference >= 0 ? 'מעל הצפוי' : 'מתחת לצפוי'}
            </span>
          </div>
        </div>
      </div>
      
      <div className="chart-content">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={data}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="name" 
              tick={{ fontSize: 12, textAnchor: 'middle' }}
              interval={0}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `₪${value.toLocaleString('he-IL')}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="amount" 
              radius={[4, 4, 0, 0]}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.type === 'expected' ? '#FFD700' : '#4ECDC4'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed comparison */}
      <div className="gifts-details">
        <div className="detail-row">
          <div className="detail-item expected">
            <div className="detail-icon">📈</div>
            <div className="detail-content">
              <span className="detail-label">מתנות צפויות</span>
              <span className="detail-value">₪{expectedGifts.toLocaleString('he-IL')}</span>
            </div>
          </div>
          
          <div className="detail-item actual">
            <div className="detail-icon">💰</div>
            <div className="detail-content">
              <span className="detail-label">מתנות שהתקבלו</span>
              <span className="detail-value">₪{actualGifts.toLocaleString('he-IL')}</span>
            </div>
          </div>
        </div>
        
        <div className="percentage-display">
          <div className="percentage-bar">
            <div 
              className="percentage-fill"
              style={{ 
                width: `${Math.min(percentage, 100)}%`,
                backgroundColor: percentage >= 100 ? '#2ed573' : percentage >= 50 ? '#ffa502' : '#ff4757'
              }}
            />
          </div>
          <span className="percentage-text">
            {percentage.toFixed(1)}% מהמתנות הצפויות התקבלו
          </span>
        </div>
      </div>
    </div>
  );
};

export default GiftsChart;
