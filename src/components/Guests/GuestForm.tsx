import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { Guest } from '../../contexts/DataContext';

interface GuestFormProps {
  editingId: string | null;
  onClose: () => void;
}

const GuestForm: React.FC<GuestFormProps> = ({ editingId, onClose }) => {
  const { guests, addGuest, updateGuest, deleteGuest } = useData();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    invitedCount: '2',
    actualCount: '',
    expectedGift: '500',
    actualGift: '',
    notes: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load existing guest data if editing
  useEffect(() => {
    if (editingId) {
      const guest = guests.find(guest => guest.id === editingId);
      if (guest) {
        setFormData({
          name: guest.name,
          phone: guest.phone,
          invitedCount: guest.invitedCount.toString(),
          actualCount: guest.actualCount ? guest.actualCount.toString() : '',
          expectedGift: guest.expectedGift.toString(),
          actualGift: guest.actualGift ? guest.actualGift.toString() : '',
          notes: guest.notes || ''
        });
      }
    }
  }, [editingId, guests]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (error) setError('');
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('אנא הזינו שם אורח/משפחה');
      return false;
    }
    if (!formData.phone.trim()) {
      setError('אנא הזינו מספר טלפון');
      return false;
    }
    if (!formData.invitedCount || Number(formData.invitedCount) <= 0) {
      setError('אנא הזינו מספר מוזמנים תקין');
      return false;
    }
    if (formData.actualCount && Number(formData.actualCount) < 0) {
      setError('מספר משתתפים בפועל לא יכול להיות שלילי');
      return false;
    }
    if (formData.expectedGift && Number(formData.expectedGift) < 0) {
      setError('סכום מתנה צפוי לא יכול להיות שלילי');
      return false;
    }
    if (formData.actualGift && Number(formData.actualGift) < 0) {
      setError('סכום מתנה בפועל לא יכול להיות שלילי');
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
      // Build guest data object, only including defined values
      const guestData: any = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        invitedCount: Number(formData.invitedCount),
        expectedGift: Number(formData.expectedGift) || 0
      };

      // Only add optional fields if they have values
      if (formData.actualCount) {
        guestData.actualCount = Number(formData.actualCount);
      }
      
      if (formData.actualGift) {
        guestData.actualGift = Number(formData.actualGift);
      }
      
      if (formData.notes.trim()) {
        guestData.notes = formData.notes.trim();
      }

      if (editingId) {
        await updateGuest(editingId, guestData);
      } else {
        await addGuest(guestData);
      }

      onClose();
    } catch (error: any) {
      setError('שגיאה בשמירת האורח. אנא נסו שוב.');
      console.error('Error saving guest:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!editingId) return;
    
    const confirmed = window.confirm('האם אתם בטוחים שברצונכם למחוק אורח זה?');
    if (!confirmed) return;

    setLoading(true);
    try {
      await deleteGuest(editingId);
      onClose();
    } catch (error) {
      setError('שגיאה במחיקת האורח. אנא נסו שוב.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="guest-form">
      <div className="form-header">
        <h2>{editingId ? 'עריכת אורח' : 'אורח חדש'}</h2>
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

      <form onSubmit={handleSubmit} className="guest-form-content">
        {/* Guest Name */}
        <div className="form-group">
          <label htmlFor="name">שם אורח/משפחה *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="לדוגמה: משפחת כהן"
            required
          />
        </div>

        {/* Phone Number */}
        <div className="form-group">
          <label htmlFor="phone">מספר טלפון *</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder="050-1234567"
            required
          />
        </div>

        <div className="form-row">
          {/* Invited Count */}
          <div className="form-group">
            <label htmlFor="invitedCount">מספר מוזמנים *</label>
            <input
              type="number"
              id="invitedCount"
              name="invitedCount"
              value={formData.invitedCount}
              onChange={handleInputChange}
              min="1"
              step="1"
              required
            />
          </div>

          {/* Actual Count */}
          <div className="form-group">
            <label htmlFor="actualCount">הגיעו בפועל</label>
            <input
              type="number"
              id="actualCount"
              name="actualCount"
              value={formData.actualCount}
              onChange={handleInputChange}
              min="0"
              step="1"
              placeholder="רק אחרי החתונה"
            />
            <small className="field-hint">
              מספר האנשים שהגיעו בפועל (למילוי אחרי החתונה)
            </small>
          </div>
        </div>

        <div className="form-row">
          {/* Expected Gift */}
          <div className="form-group">
            <label htmlFor="expectedGift">מתנה צפויה</label>
            <div className="currency-input">
              <input
                type="number"
                id="expectedGift"
                name="expectedGift"
                value={formData.expectedGift}
                onChange={handleInputChange}
                min="0"
                step="1"
                placeholder="500"
              />
            </div>
            <small className="field-hint">
              הערכה של סכום המתנה שתתקבל מהאורח
            </small>
          </div>

          {/* Actual Gift */}
          <div className="form-group">
            <label htmlFor="actualGift">מתנה שהתקבלה</label>
            <div className="currency-input">
              <input
                type="number"
                id="actualGift"
                name="actualGift"
                value={formData.actualGift}
                onChange={handleInputChange}
                min="0"
                step="1"
                placeholder="רק אחרי החתונה"
              />
            </div>
            <small className="field-hint">
              הסכום שהתקבל בפועל (למילוי אחרי החתונה)
            </small>
          </div>
        </div>

        {/* Notes */}
        <div className="form-group">
          <label htmlFor="notes">הערות</label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            placeholder="הערות נוספות על האורח (קשר משפחתי, העדפות, אלרגיות וכו')"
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
                editingId ? 'עדכן אורח' : 'הוסף אורח'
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
              🗑️ מחק אורח
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default GuestForm;
