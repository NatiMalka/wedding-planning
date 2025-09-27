import React, { useState, useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import GuestSummary from './GuestSummary';
import GuestForm from './GuestForm';
import GuestList from './GuestList';
import GuestFilters from './GuestFilters';
import './Guests.css';

export interface GuestFilters {
  search: string;
  giftStatus: string; // 'all' | 'expected' | 'received' | 'none'
  attendanceStatus: string; // 'all' | 'confirmed' | 'pending' | 'attended'
  giftRange: {
    min: string;
    max: string;
  };
}

const Guests: React.FC = () => {
  const { guests, loading } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingGuest, setEditingGuest] = useState<string | null>(null);
  const [filters, setFilters] = useState<GuestFilters>({
    search: '',
    giftStatus: 'all',
    attendanceStatus: 'all',
    giftRange: { min: '', max: '' }
  });

  // Filter guests based on current filters
  const filteredGuests = useMemo(() => {
    return guests.filter(guest => {
      // Search filter (name or phone)
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        const matchesName = guest.name.toLowerCase().includes(searchTerm);
        const matchesPhone = guest.phone.includes(searchTerm);
        if (!matchesName && !matchesPhone) {
          return false;
        }
      }

      // Gift status filter
      if (filters.giftStatus !== 'all') {
        if (filters.giftStatus === 'received' && !guest.actualGift) {
          return false;
        }
        if (filters.giftStatus === 'expected' && guest.actualGift) {
          return false;
        }
        if (filters.giftStatus === 'none' && (guest.expectedGift > 0 || guest.actualGift)) {
          return false;
        }
      }

      // Attendance status filter
      if (filters.attendanceStatus !== 'all') {
        if (filters.attendanceStatus === 'attended' && !guest.actualCount) {
          return false;
        }
        if (filters.attendanceStatus === 'confirmed' && guest.actualCount) {
          return false;
        }
        if (filters.attendanceStatus === 'pending' && (guest.actualCount || guest.actualCount === 0)) {
          return false;
        }
      }

      // Gift amount range filter
      if (filters.giftRange.min) {
        const minAmount = Number(filters.giftRange.min);
        const giftAmount = guest.actualGift || guest.expectedGift;
        if (giftAmount < minAmount) {
          return false;
        }
      }

      if (filters.giftRange.max) {
        const maxAmount = Number(filters.giftRange.max);
        const giftAmount = guest.actualGift || guest.expectedGift;
        if (giftAmount > maxAmount) {
          return false;
        }
      }

      return true;
    });
  }, [guests, filters]);

  const handleAddGuest = () => {
    setEditingGuest(null);
    setShowForm(true);
  };

  const handleEditGuest = (id: string) => {
    setEditingGuest(id);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingGuest(null);
  };

  const handleFilterChange = (newFilters: Partial<GuestFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>טוען נתוני אורחים...</p>
      </div>
    );
  }

  return (
    <div className="guests-page">
      <div className="page-header">
        <h1>👥 אורחים ומתנות</h1>
        <p>נהלו את רשימת האורחים ועקבו אחר המתנות שלכם</p>
        <button 
          className="btn btn-primary add-guest-btn"
          onClick={handleAddGuest}
        >
          ➕ הוסף אורח חדש
        </button>
      </div>

      {/* Guest Summary */}
      <GuestSummary guests={filteredGuests} />

      {/* Filters */}
      <GuestFilters 
        filters={filters} 
        onFilterChange={handleFilterChange}
        guests={guests}
      />

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={handleCloseForm}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <GuestForm 
              editingId={editingGuest}
              onClose={handleCloseForm}
            />
          </div>
        </div>
      )}

      {/* Guests List */}
      <div className="guests-section">
        <div className="section-header">
          <h2>רשימת אורחים</h2>
          <div className="results-count">
            {filteredGuests.length} מתוך {guests.length} אורחים
          </div>
        </div>

        {filteredGuests.length === 0 ? (
          <div className="empty-state">
            {guests.length === 0 ? (
              <>
                <div className="empty-icon">👥</div>
                <h3>התחילו לבנות את רשימת האורחים</h3>
                <p>הוסיפו את האורח הראשון לחתונה שלכם</p>
                <button 
                  className="btn btn-primary"
                  onClick={handleAddGuest}
                >
                  הוסף אורח ראשון
                </button>
              </>
            ) : (
              <>
                <div className="empty-icon">🔍</div>
                <h3>לא נמצאו אורחים</h3>
                <p>נסו לשנות את הפילטרים או להוסיף אורחים חדשים</p>
                <button 
                  className="btn btn-secondary"
                  onClick={() => setFilters({
                    search: '',
                    giftStatus: 'all',
                    attendanceStatus: 'all',
                    giftRange: { min: '', max: '' }
                  })}
                >
                  נקה פילטרים
                </button>
              </>
            )}
          </div>
        ) : (
          <GuestList 
            guests={filteredGuests}
            onEdit={handleEditGuest}
          />
        )}
      </div>
    </div>
  );
};

export default Guests;