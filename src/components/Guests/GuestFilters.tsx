import React from 'react';
import { Guest } from '../../contexts/DataContext';

interface GuestFiltersProps {
  filters: {
    search: string;
    giftStatus: string;
    attendanceStatus: string;
    giftRange: {
      min: string;
      max: string;
    };
  };
  onFilterChange: (filters: any) => void;
  guests: Guest[];
}

const GuestFilters: React.FC<GuestFiltersProps> = ({ filters, onFilterChange, guests }) => {
  const handleFilterChange = (key: string, value: any) => {
    onFilterChange({ [key]: value });
  };

  const handleGiftRangeChange = (key: 'min' | 'max', value: string) => {
    onFilterChange({
      giftRange: {
        ...filters.giftRange,
        [key]: value
      }
    });
  };

  const clearAllFilters = () => {
    onFilterChange({
      search: '',
      giftStatus: 'all',
      attendanceStatus: 'all',
      giftRange: { min: '', max: '' }
    });
  };

  const hasActiveFilters = () => {
    return (
      filters.search !== '' ||
      filters.giftStatus !== 'all' ||
      filters.attendanceStatus !== 'all' ||
      filters.giftRange.min !== '' ||
      filters.giftRange.max !== ''
    );
  };

  // Count guests for each filter option
  const getGiftStatusCount = (status: string) => {
    if (status === 'all') return guests.length;
    if (status === 'received') return guests.filter(guest => guest.actualGift && guest.actualGift > 0).length;
    if (status === 'expected') return guests.filter(guest => !guest.actualGift && guest.expectedGift > 0).length;
    if (status === 'none') return guests.filter(guest => !guest.actualGift && guest.expectedGift === 0).length;
    return 0;
  };

  const getAttendanceStatusCount = (status: string) => {
    if (status === 'all') return guests.length;
    if (status === 'attended') return guests.filter(guest => guest.actualCount && guest.actualCount > 0).length;
    if (status === 'confirmed') return guests.filter(guest => guest.actualCount !== undefined).length;
    if (status === 'pending') return guests.filter(guest => guest.actualCount === undefined).length;
    return 0;
  };

  return (
    <div className="guest-filters">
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
              placeholder="חפש לפי שם או טלפון..."
            />
          </div>

          {/* Gift Status Filter */}
          <div className="filter-group">
            <label htmlFor="gift-status-filter">סטטוס מתנה</label>
            <select
              id="gift-status-filter"
              value={filters.giftStatus}
              onChange={(e) => handleFilterChange('giftStatus', e.target.value)}
            >
              <option value="all">הכל ({getGiftStatusCount('all')})</option>
              <option value="received">התקבלה ({getGiftStatusCount('received')})</option>
              <option value="expected">צפויה ({getGiftStatusCount('expected')})</option>
              <option value="none">ללא מתנה ({getGiftStatusCount('none')})</option>
            </select>
          </div>

          {/* Attendance Status Filter */}
          <div className="filter-group">
            <label htmlFor="attendance-filter">סטטוס נוכחות</label>
            <select
              id="attendance-filter"
              value={filters.attendanceStatus}
              onChange={(e) => handleFilterChange('attendanceStatus', e.target.value)}
            >
              <option value="all">הכל ({getAttendanceStatusCount('all')})</option>
              <option value="attended">הגיעו ({getAttendanceStatusCount('attended')})</option>
              <option value="confirmed">אישרו נוכחות ({getAttendanceStatusCount('confirmed')})</option>
              <option value="pending">ממתינים לאישור ({getAttendanceStatusCount('pending')})</option>
            </select>
          </div>

          {/* Gift Amount Range */}
          <div className="filter-group">
            <label>טווח סכום מתנה (₪)</label>
            <div className="range-inputs">
              <input
                type="number"
                value={filters.giftRange.min}
                onChange={(e) => handleGiftRangeChange('min', e.target.value)}
                placeholder="מ-"
                min="0"
              />
              <span className="range-separator">עד</span>
              <input
                type="number"
                value={filters.giftRange.max}
                onChange={(e) => handleGiftRangeChange('max', e.target.value)}
                placeholder="עד"
                min="0"
              />
            </div>
          </div>
        </div>

        {/* Quick Filter Buttons */}
        <div className="quick-filters">
          <span className="quick-filters-label">פילטר מהיר:</span>
          <div className="quick-filter-buttons">
            <button 
              className={`quick-filter-btn ${filters.attendanceStatus === 'pending' ? 'active' : ''}`}
              onClick={() => handleFilterChange('attendanceStatus', filters.attendanceStatus === 'pending' ? 'all' : 'pending')}
            >
              ⏳ ממתינים לRSVP ({getAttendanceStatusCount('pending')})
            </button>
            
            <button 
              className={`quick-filter-btn ${filters.attendanceStatus === 'attended' ? 'active' : ''}`}
              onClick={() => handleFilterChange('attendanceStatus', filters.attendanceStatus === 'attended' ? 'all' : 'attended')}
            >
              ✅ הגיעו ({getAttendanceStatusCount('attended')})
            </button>

            <button 
              className={`quick-filter-btn ${filters.giftStatus === 'received' ? 'active' : ''}`}
              onClick={() => handleFilterChange('giftStatus', filters.giftStatus === 'received' ? 'all' : 'received')}
            >
              💰 מתנות שהתקבלו ({getGiftStatusCount('received')})
            </button>

            <button 
              className={`quick-filter-btn ${filters.giftStatus === 'expected' ? 'active' : ''}`}
              onClick={() => handleFilterChange('giftStatus', filters.giftStatus === 'expected' ? 'all' : 'expected')}
            >
              🎁 מתנות צפויות ({getGiftStatusCount('expected')})
            </button>

            {/* VIP Guests - high gift amount */}
            <button 
              className="quick-filter-btn vip"
              onClick={() => {
                onFilterChange({
                  giftRange: {
                    min: '1000',
                    max: ''
                  }
                });
              }}
            >
              👑 VIP (מעל ₪1,000)
            </button>

            {/* Family filter - more than 2 invited */}
            <button 
              className="quick-filter-btn family"
              onClick={() => {
                // This would require additional logic to filter by invited count > 2
                const familyGuests = guests.filter(guest => guest.invitedCount > 2);
                // For now, we'll use search to show concept
                console.log('Family filter - would show guests with invitedCount > 2');
              }}
            >
              👨‍👩‍👧‍👦 משפחות גדולות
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
              
              {filters.giftStatus !== 'all' && (
                <span className="filter-tag">
                  מתנה: {
                    filters.giftStatus === 'received' ? 'התקבלה' :
                    filters.giftStatus === 'expected' ? 'צפויה' :
                    filters.giftStatus === 'none' ? 'ללא מתנה' : filters.giftStatus
                  }
                  <button onClick={() => handleFilterChange('giftStatus', 'all')}>✕</button>
                </span>
              )}
              
              {filters.attendanceStatus !== 'all' && (
                <span className="filter-tag">
                  נוכחות: {
                    filters.attendanceStatus === 'attended' ? 'הגיעו' :
                    filters.attendanceStatus === 'confirmed' ? 'אישרו' :
                    filters.attendanceStatus === 'pending' ? 'ממתינים' : filters.attendanceStatus
                  }
                  <button onClick={() => handleFilterChange('attendanceStatus', 'all')}>✕</button>
                </span>
              )}
              
              {(filters.giftRange.min || filters.giftRange.max) && (
                <span className="filter-tag">
                  סכום: ₪{filters.giftRange.min || '0'} - ₪{filters.giftRange.max || '∞'}
                  <button onClick={() => onFilterChange({ giftRange: { min: '', max: '' } })}>✕</button>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Statistics Summary */}
        <div className="filter-stats">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">{guests.length}</span>
              <span className="stat-label">סה"כ משפחות</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{guests.reduce((sum, guest) => sum + guest.invitedCount, 0)}</span>
              <span className="stat-label">סה"כ מוזמנים</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{getAttendanceStatusCount('pending')}</span>
              <span className="stat-label">ממתינים לRSVP</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{getGiftStatusCount('received')}</span>
              <span className="stat-label">מתנות שהתקבלו</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuestFilters;
