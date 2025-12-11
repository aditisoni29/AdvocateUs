import React, { useEffect, useMemo, useState } from 'react';
import {
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaTimes,
  FaVideo,
} from 'react-icons/fa';
import lawyerService from '../../../api/client/lawyerService';

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.55)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '18px',
  zIndex: 1100,
};

const modalStyle = {
  background: '#fff',
  borderRadius: 14,
  width: 'min(720px, 95vw)',
  maxHeight: '90vh',
  overflow: 'hidden',
  boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
  display: 'flex',
  flexDirection: 'column',
};

const headerStyle = {
  padding: '18px 22px',
  borderBottom: '1px solid #e5e7eb',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
};

const bodyStyle = {
  padding: '18px 22px 22px',
  overflowY: 'auto',
};

const slotsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
  gap: '10px',
};

const slotStyle = {
  border: '1px solid #e5e7eb',
  borderRadius: 10,
  padding: '10px 12px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 8,
  background: '#f9fafb',
};

const buttonBase = {
  border: 'none',
  borderRadius: 10,
  padding: '10px 14px',
  fontWeight: 600,
  cursor: 'pointer',
};

const dateInputStyle = {
  border: '1px solid #d1d5db',
  borderRadius: 8,
  padding: '10px 12px',
  fontSize: 15,
};

const modePillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  background: '#e5f0ff',
  color: '#1d4ed8',
  borderRadius: 999,
  padding: '5px 10px',
  fontSize: 12,
  fontWeight: 600,
};

const LawyerAvailabilityModal = ({ isOpen, onClose, lawyer }) => {
  const lawyerId = useMemo(
    () => lawyer?._id || lawyer?.id || lawyer?.lawyerId,
    [lawyer]
  );

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Reset when the modal opens or lawyer changes
  useEffect(() => {
    if (!isOpen) return;
    const today = new Date();
    const nextTwoWeeks = new Date();
    nextTwoWeeks.setDate(today.getDate() + 14);

    setSelectedDate(today.toISOString().split('T')[0]);
    setSlots([]);
    setError('');

    // Fetch availability for today
    fetchSlots(today.toISOString().split('T')[0]);
  }, [isOpen, lawyerId]);

  // Fetch slots when date changes
  useEffect(() => {
    if (!isOpen || !selectedDate) return;
    fetchSlots(selectedDate);
  }, [selectedDate]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchSlots = async (date) => {
    if (!lawyerId) return;
    setLoading(true);
    setError('');
    try {
      const data = await lawyerService.getAvailableSlots(lawyerId, date);
      const safeSlots = Array.isArray(data?.slots) ? data.slots : [];
      setSlots(safeSlots);
    } catch (err) {
      setSlots([]);
      setError(
        err?.message ||
          'Unable to load availability. Please try another date or refresh.'
      );
    } finally {
      setLoading(false);
    }
  };

  const modeIcon = (mode) => {
    if (mode === 'video') return <FaVideo size={13} />;
    return <FaMapMarkerAlt size={13} />;
  };

  if (!isOpen || !lawyer) return null;

  const minDate = new Date();
  const maxDate = new Date();
  maxDate.setDate(minDate.getDate() + 14);

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div style={headerStyle}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20, color: '#0f172a' }}>
              Lawyer Availability
            </div>
            <div style={{ color: '#475569', fontSize: 14, marginTop: 4 }}>
              {lawyer.firmName ||
                [lawyer.firstName, lawyer.lastName].filter(Boolean).join(' ') ||
                'Selected Lawyer'}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close availability modal"
            style={{ ...buttonBase, background: 'transparent', padding: 8 }}
          >
            <FaTimes size={18} color="#475569" />
          </button>
        </div>

        <div style={bodyStyle}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 16,
              flexWrap: 'wrap',
            }}
          >
            <label
              htmlFor="availability-date"
              style={{ display: 'flex', gap: 8, alignItems: 'center' }}
            >
              <FaCalendarAlt color="#1d4ed8" />
              <span style={{ fontWeight: 600, color: '#0f172a' }}>
                Choose a date
              </span>
            </label>
            <input
              id="availability-date"
              type="date"
              value={selectedDate}
              min={minDate.toISOString().split('T')[0]}
              max={maxDate.toISOString().split('T')[0]}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={dateInputStyle}
            />
          </div>

          {loading ? (
            <div style={{ padding: '18px 0', color: '#475569' }}>
              <FaClock style={{ marginRight: 8 }} />
              Loading available slots...
            </div>
          ) : error ? (
            <div
              style={{
                padding: '14px',
                border: '1px solid #fecdd3',
                background: '#fff1f2',
                color: '#be123c',
                borderRadius: 10,
              }}
            >
              {error}
            </div>
          ) : slots.length === 0 ? (
            <div
              style={{
                padding: '18px',
                borderRadius: 10,
                border: '1px dashed #e2e8f0',
                background: '#f8fafc',
                color: '#475569',
              }}
            >
              No available slots for this date. Try another date.
            </div>
          ) : (
            <div style={slotsGridStyle}>
              {slots.map((slot) => (
                <div
                  key={`${slot.start}-${slot.mode || 'in-person'}`}
                  style={slotStyle}
                >
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>
                    {slot.start}
                  </span>
                  <span style={modePillStyle}>
                    {modeIcon(slot.mode)}
                    {slot.mode === 'video' ? 'Video' : 'In Person'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LawyerAvailabilityModal;

