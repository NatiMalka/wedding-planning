import React, { useState } from 'react';
import { Guest } from '../../contexts/DataContext';
import { useData } from '../../contexts/DataContext';

interface GuestListProps {
  guests: Guest[];
  onEdit: (id: string) => void;
}

const GuestList: React.FC<GuestListProps> = ({ guests, onEdit }) => {
  const { updateGuest } = useData();
  const [sortBy, setSortBy] = useState<'name' | 'invited' | 'attended' | 'expectedGift' | 'actualGift'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const formatCurrency = (amount: number) => {
    const numAmount = Math.round(amount * 100) / 100;
    return `₪${numAmount.toLocaleString('he-IL', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 2 
    })}`;
  };

  const getAttendanceStatus = (guest: Guest) => {
    if (guest.actualCount !== undefined) {
      if (guest.actualCount === 0) {
        return { status: 'not-attended', label: '❌ לא הגיעו', class: 'not-attended' };
      } else if (guest.actualCount === guest.invitedCount) {
        return { status: 'attended-full', label: '✅ הגיעו כולם', class: 'attended-full' };
      } else if (guest.actualCount < guest.invitedCount) {
        return { status: 'attended-partial', label: `⚠️ הגיעו ${guest.actualCount} מתוך ${guest.invitedCount}`, class: 'attended-partial' };
      } else {
        return { status: 'attended-more', label: `🎉 הגיעו ${guest.actualCount} (יותר מהמוזמנים)`, class: 'attended-more' };
      }
    }
    return { status: 'pending', label: '⏳ ממתין לאישור', class: 'pending' };
  };

  const getGiftStatus = (guest: Guest) => {
    if (guest.actualGift && guest.actualGift > 0) {
      const difference = guest.actualGift - guest.expectedGift;
      if (difference > 0) {
        return { status: 'above-expected', label: `💰 ${formatCurrency(guest.actualGift)} (${formatCurrency(difference)} מעל הצפוי)`, class: 'above-expected' };
      } else if (difference < 0) {
        return { status: 'below-expected', label: `💰 ${formatCurrency(guest.actualGift)} (${formatCurrency(Math.abs(difference))} מתחת לצפוי)`, class: 'below-expected' };
      } else {
        return { status: 'as-expected', label: `💰 ${formatCurrency(guest.actualGift)} (כצפוי)`, class: 'as-expected' };
      }
    }
    
    if (guest.expectedGift > 0) {
      return { status: 'expected', label: `🎁 צפוי: ${formatCurrency(guest.expectedGift)}`, class: 'expected' };
    }
    
    return { status: 'no-gift', label: '🚫 ללא מתנה', class: 'no-gift' };
  };

  const sortedGuests = React.useMemo(() => {
    const sorted = [...guests].sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'invited':
          aValue = a.invitedCount;
          bValue = b.invitedCount;
          break;
        case 'attended':
          aValue = a.actualCount || 0;
          bValue = b.actualCount || 0;
          break;
        case 'expectedGift':
          aValue = a.expectedGift;
          bValue = b.expectedGift;
          break;
        case 'actualGift':
          aValue = a.actualGift || 0;
          bValue = b.actualGift || 0;
          break;
        default:
          return 0;
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    
    return sorted;
  }, [guests, sortBy, sortOrder]);

  const handleSort = (newSortBy: typeof sortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  const quickUpdateAttendance = async (guest: Guest, attended: number) => {
    try {
      await updateGuest(guest.id, { actualCount: attended });
    } catch (error) {
      console.error('Error updating attendance:', error);
    }
  };

  const quickUpdateGift = async (guest: Guest, amount: number) => {
    try {
      await updateGuest(guest.id, { actualGift: amount });
    } catch (error) {
      console.error('Error updating gift:', error);
    }
  };

  const getSortIcon = (column: typeof sortBy) => {
    if (sortBy !== column) return '↕️';
    return sortOrder === 'asc' ? '↗️' : '↘️';
  };

  return (
    <div className="guest-list">
      {/* Sort Controls */}
      <div className="sort-controls">
        <label>מיון לפי:</label>
        <div className="sort-buttons">
          <button 
            className={`sort-btn ${sortBy === 'name' ? 'active' : ''}`}
            onClick={() => handleSort('name')}
          >
            שם {getSortIcon('name')}
          </button>
          <button 
            className={`sort-btn ${sortBy === 'invited' ? 'active' : ''}`}
            onClick={() => handleSort('invited')}
          >
            מוזמנים {getSortIcon('invited')}
          </button>
          <button 
            className={`sort-btn ${sortBy === 'attended' ? 'active' : ''}`}
            onClick={() => handleSort('attended')}
          >
            הגיעו {getSortIcon('attended')}
          </button>
          <button 
            className={`sort-btn ${sortBy === 'expectedGift' ? 'active' : ''}`}
            onClick={() => handleSort('expectedGift')}
          >
            מתנה צפויה {getSortIcon('expectedGift')}
          </button>
          <button 
            className={`sort-btn ${sortBy === 'actualGift' ? 'active' : ''}`}
            onClick={() => handleSort('actualGift')}
          >
            מתנה בפועל {getSortIcon('actualGift')}
          </button>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="desktop-view">
        <table className="guests-table">
          <thead>
            <tr>
              <th>שם</th>
              <th>טלפון</th>
              <th>מוזמנים</th>
              <th>הגיעו</th>
              <th>סטטוס נוכחות</th>
              <th>מתנה צפויה</th>
              <th>מתנה בפועל</th>
              <th>סטטוס מתנה</th>
              <th>פעולות</th>
            </tr>
          </thead>
          <tbody>
            {sortedGuests.map(guest => {
              const attendanceStatus = getAttendanceStatus(guest);
              const giftStatus = getGiftStatus(guest);
              
              return (
                <tr key={guest.id} className="guest-row">
                  <td>
                    <div className="guest-info">
                      <strong>{guest.name}</strong>
                      {guest.notes && (
                        <div className="notes-preview" title={guest.notes}>
                          📝 {guest.notes.substring(0, 30)}
                          {guest.notes.length > 30 && '...'}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <a href={`tel:${guest.phone}`} className="phone-link">
                      {guest.phone}
                    </a>
                  </td>
                  <td>
                    <span className="count-badge invited">{guest.invitedCount}</span>
                  </td>
                  <td>
                    <div className="attendance-cell">
                      <span className="count-badge attended">
                        {guest.actualCount !== undefined ? guest.actualCount : '-'}
                      </span>
                      {guest.actualCount === undefined && (
                        <div className="quick-actions">
                          <button 
                            className="quick-btn success"
                            onClick={() => quickUpdateAttendance(guest, guest.invitedCount)}
                            title="כולם הגיעו"
                          >
                            ✓
                          </button>
                          <button 
                            className="quick-btn danger"
                            onClick={() => quickUpdateAttendance(guest, 0)}
                            title="לא הגיעו"
                          >
                            ✗
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${attendanceStatus.class}`}>
                      {attendanceStatus.label}
                    </span>
                  </td>
                  <td>
                    <span className="amount">{formatCurrency(guest.expectedGift)}</span>
                  </td>
                  <td>
                    <div className="gift-cell">
                      <span className="amount">
                        {guest.actualGift ? formatCurrency(guest.actualGift) : '-'}
                      </span>
                      {!guest.actualGift && guest.expectedGift > 0 && (
                        <button 
                          className="quick-btn gift"
                          onClick={() => quickUpdateGift(guest, guest.expectedGift)}
                          title="סמן מתנה כצפוי"
                        >
                          💰
                        </button>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${giftStatus.class}`}>
                      {giftStatus.label}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEdit(guest.id)}
                      >
                        ✏️ ערוך
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="mobile-view">
        {sortedGuests.map(guest => {
          const attendanceStatus = getAttendanceStatus(guest);
          const giftStatus = getGiftStatus(guest);
          
          return (
            <div key={guest.id} className="guest-card">
              <div className="card-header">
                <div className="guest-info">
                  <h3>{guest.name}</h3>
                  <a href={`tel:${guest.phone}`} className="phone-link">
                    📞 {guest.phone}
                  </a>
                </div>
                <div className="guest-stats">
                  <div className="stat-item">
                    <span className="stat-label">מוזמנים:</span>
                    <span className="count-badge invited">{guest.invitedCount}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">הגיעו:</span>
                    <span className="count-badge attended">
                      {guest.actualCount !== undefined ? guest.actualCount : '?'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="card-content">
                <div className="status-row">
                  <span className={`status-badge ${attendanceStatus.class}`}>
                    {attendanceStatus.label}
                  </span>
                </div>
                
                <div className="gift-info">
                  <div className="gift-row">
                    <span className="gift-label">מתנה צפויה:</span>
                    <span className="gift-amount">{formatCurrency(guest.expectedGift)}</span>
                  </div>
                  <div className="gift-row">
                    <span className="gift-label">מתנה בפועל:</span>
                    <span className="gift-amount">
                      {guest.actualGift ? formatCurrency(guest.actualGift) : 'לא הוזן'}
                    </span>
                  </div>
                  <div className="gift-status">
                    <span className={`status-badge ${giftStatus.class}`}>
                      {giftStatus.label}
                    </span>
                  </div>
                </div>

                {guest.notes && (
                  <div className="notes-section">
                    <strong>הערות:</strong>
                    <p>{guest.notes}</p>
                  </div>
                )}
              </div>
              
              <div className="card-actions">
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => onEdit(guest.id)}
                >
                  ✏️ ערוך פרטים
                </button>
                
                {guest.actualCount === undefined && (
                  <div className="quick-attendance">
                    <button 
                      className="btn btn-success btn-sm"
                      onClick={() => quickUpdateAttendance(guest, guest.invitedCount)}
                    >
                      ✓ הגיעו
                    </button>
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => quickUpdateAttendance(guest, 0)}
                    >
                      ✗ לא הגיעו
                    </button>
                  </div>
                )}
                
                {!guest.actualGift && guest.expectedGift > 0 && (
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => quickUpdateGift(guest, guest.expectedGift)}
                  >
                    💰 מתנה כצפוי
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GuestList;
