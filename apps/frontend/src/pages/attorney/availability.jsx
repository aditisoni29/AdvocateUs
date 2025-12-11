import React, { useState, useEffect } from 'react';
import { FaClock, FaPlus, FaTrash, FaSave, FaSpinner } from 'react-icons/fa';
import { useAuth } from '../../hooks/client/useAuth';
import api from '../../services/legal/axios';
import './availability.css';

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

const MODES = [
  { value: 'in-person', label: 'In-Person' },
  { value: 'video', label: 'Video Call' },
];

const AttorneyAvailability = () => {
  const { currentUser } = useAuth();
  const [availability, setAvailability] = useState({});
  const [timezone, setTimezone] = useState('UTC');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Initialize availability structure
  useEffect(() => {
    const initialAvailability = {};
    DAYS_OF_WEEK.forEach((day) => {
      initialAvailability[day.value] = { slots: [], timezone: 'UTC' };
    });
    setAvailability(initialAvailability);
  }, []);

  // Fetch existing availability
  useEffect(() => {
    const fetchAvailability = async () => {
      if (!currentUser?._id) return;

      try {
        setLoading(true);
        setError(null);
        const response = await api.get(`/v1/availability/lawyer/${currentUser._id}/all`);
        
        if (response.data?.availability) {
          setAvailability(response.data.availability);
          // Set timezone from first available day or default to UTC
          const firstDay = Object.values(response.data.availability).find(
            (day) => day.slots && day.slots.length > 0
          );
          if (firstDay?.timezone) {
            setTimezone(firstDay.timezone);
          }
        }
      } catch (err) {
        console.error('Failed to fetch availability:', err);
        setError('Failed to load availability. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, [currentUser]);

  // Parse slot string (e.g., "09:00|in-person" or "09:00")
  const parseSlot = (slotStr) => {
    const [time, mode] = slotStr.split('|');
    return {
      time: time || '',
      mode: mode || 'in-person',
    };
  };

  // Format slot to string
  const formatSlot = (time, mode) => {
    return `${time}|${mode}`;
  };

  // Add a new time slot for a day
  const addSlot = (dayOfWeek) => {
    setAvailability((prev) => ({
      ...prev,
      [dayOfWeek]: {
        ...prev[dayOfWeek],
        slots: [...(prev[dayOfWeek]?.slots || []), '09:00|in-person'],
      },
    }));
  };

  // Remove a time slot
  const removeSlot = (dayOfWeek, index) => {
    setAvailability((prev) => ({
      ...prev,
      [dayOfWeek]: {
        ...prev[dayOfWeek],
        slots: prev[dayOfWeek].slots.filter((_, i) => i !== index),
      },
    }));
  };

  // Update a time slot
  const updateSlot = (dayOfWeek, index, field, value) => {
    setAvailability((prev) => {
      const day = prev[dayOfWeek] || { slots: [] };
      const slotStr = day.slots[index] || '09:00|in-person';
      const slot = parseSlot(slotStr);

      if (field === 'time') {
        slot.time = value;
      } else if (field === 'mode') {
        slot.mode = value;
      }

      const newSlots = [...day.slots];
      newSlots[index] = formatSlot(slot.time, slot.mode);

      return {
        ...prev,
        [dayOfWeek]: {
          ...day,
          slots: newSlots,
        },
      };
    });
  };

  // Save all availability
  const saveAvailability = async () => {
    if (!currentUser?._id) {
      setError('User not found. Please log in again.');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      // Save each day's availability
      const savePromises = DAYS_OF_WEEK.map(async (day) => {
        const dayData = availability[day.value] || { slots: [] };
        const slots = dayData.slots || [];

        // Only save if there are slots
        if (slots.length > 0) {
          return api.post('/v1/availability/lawyer', {
            lawyer_id: currentUser._id,
            day_of_week: day.value,
            available_slots: slots,
            timezone: timezone,
          });
        } else {
          // Remove availability for days with no slots
          // Note: The backend doesn't have a delete endpoint, so we'll just skip empty days
          return Promise.resolve();
        }
      });

      await Promise.all(savePromises);
      setSuccess('Availability saved successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Failed to save availability:', err);
      setError(err.response?.data?.message || 'Failed to save availability. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="availability-page">
        <div className="availability-loading">
          <FaSpinner className="spinner" />
          <p>Loading availability...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="availability-page">
      <div className="availability-header">
        <h1>
          <FaClock /> Manage Availability
        </h1>
        <p>Set your available time slots for each day of the week</p>
      </div>

      {error && (
        <div className="availability-alert availability-alert-error">
          <p>{error}</p>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      {success && (
        <div className="availability-alert availability-alert-success">
          <p>{success}</p>
        </div>
      )}

      <div className="availability-timezone">
        <label htmlFor="timezone">Timezone:</label>
        <select
          id="timezone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
        >
          <option value="UTC">UTC</option>
          <option value="America/New_York">Eastern Time (ET)</option>
          <option value="America/Chicago">Central Time (CT)</option>
          <option value="America/Denver">Mountain Time (MT)</option>
          <option value="America/Los_Angeles">Pacific Time (PT)</option>
          <option value="Asia/Kolkata">India Standard Time (IST)</option>
          <option value="Europe/London">London (GMT)</option>
        </select>
      </div>

      <div className="availability-days">
        {DAYS_OF_WEEK.map((day) => {
          const dayData = availability[day.value] || { slots: [] };
          const slots = dayData.slots || [];

          return (
            <div key={day.value} className="availability-day-card">
              <div className="availability-day-header">
                <h3>{day.label}</h3>
                <button
                  className="btn-add-slot"
                  onClick={() => addSlot(day.value)}
                  title="Add time slot"
                >
                  <FaPlus /> Add Slot
                </button>
              </div>

              {slots.length === 0 ? (
                <div className="availability-empty">
                  <p>No time slots set for this day</p>
                </div>
              ) : (
                <div className="availability-slots">
                  {slots.map((slotStr, index) => {
                    const slot = parseSlot(slotStr);
                    return (
                      <div key={index} className="availability-slot">
                        <input
                          type="time"
                          value={slot.time}
                          onChange={(e) =>
                            updateSlot(day.value, index, 'time', e.target.value)
                          }
                          className="slot-time-input"
                        />
                        <select
                          value={slot.mode}
                          onChange={(e) =>
                            updateSlot(day.value, index, 'mode', e.target.value)
                          }
                          className="slot-mode-select"
                        >
                          {MODES.map((mode) => (
                            <option key={mode.value} value={mode.value}>
                              {mode.label}
                            </option>
                          ))}
                        </select>
                        <button
                          className="btn-remove-slot"
                          onClick={() => removeSlot(day.value, index)}
                          title="Remove slot"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="availability-actions">
        <button
          className="btn-save-availability"
          onClick={saveAvailability}
          disabled={saving}
        >
          {saving ? (
            <>
              <FaSpinner className="spinner" /> Saving...
            </>
          ) : (
            <>
              <FaSave /> Save Availability
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AttorneyAvailability;
