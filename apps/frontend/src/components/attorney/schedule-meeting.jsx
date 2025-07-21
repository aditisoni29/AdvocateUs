import axios from 'axios';
import format from 'date-fns/format';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {
  FaArrowLeft, FaCalendarTimes,
  FaChevronDown,
  FaFileAlt, FaMapMarkerAlt, FaPlusCircle,
  FaTrash,
  FaUsers
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';
import { useAuth } from '../../context/client/AuthContext';

// Styled components (unchanged):
const ScheduleMeetingContainer = styled.div`
  padding: 2rem 1rem;
  max-width: 1200px;
  margin: 0 auto;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: #2d3748;
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: #2c4f7c;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  margin-bottom: 1.5rem;
  padding: 0.5rem 0;
  transition: color 0.2s ease;

  &:hover {
    color: #1a365d;
  }

  svg {
    font-size: 0.875rem;
  }
`;

const ScheduleMeetingCard = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02);
  padding: 2.5rem;
  margin: 0 auto;
  max-width: 800px;
  border: 1px solid #edf2f7;

  @media (max-width: 768px) {
    padding: 1.75rem;
  }

  @media (max-width: 480px) {
    padding: 1.25rem;
    border-radius: 8px;
  }
`;

const MeetingHeader = styled.div`
  margin-bottom: 2.5rem;
  text-align: center;

  h2 {
    color: #0f2942;
    margin-bottom: 0.5rem;
    font-size: 1.875rem;
    font-weight: 700;
    letter-spacing: -0.025em;

    @media (max-width: 480px) {
      font-size: 1.5rem;
    }
  }

  p {
    color: #718096;
    margin: 0;
    font-size: 1.125rem;

    @media (max-width: 480px) {
      font-size: 1rem;
    }
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  position: relative;

  ${props => props.$active && css`
    label {
      color: #0f2942;
    }
  `}
`;

const Label = styled.label`
  font-weight: 600;
  color: #4a5568;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
`;

const Required = styled.span`
  color: #e53e3e;
  margin-left: 2px;
`;

const FormRow = styled.div`
  display: flex;
  gap: 1.25rem;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1.5rem;
  }

  ${FormGroup} {
    flex: 1;
  }
`;

const Input = styled.input`
  padding: 0.875rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  background-color: white;
  color: #1a202c;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:focus {
    outline: none;
    border-color: #90cdf4;
    box-shadow: 0 0 0 3px rgba(144, 205, 244, 0.3);
  }

  &::placeholder {
    color: #a0aec0;
  }
`;

const TextArea = styled.textarea`
  padding: 0.875rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  resize: vertical;
  min-height: 120px;
  color: #1a202c;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:focus {
    outline: none;
    border-color: #90cdf4;
    box-shadow: 0 0 0 3px rgba(144, 205, 244, 0.3);
  }

  &::placeholder {
    color: #a0aec0;
  }
`;

const SelectWrapper = styled.div`
  position: relative;
`;

const Select = styled.select`
  padding: 0.875rem 1rem;
  padding-right: 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  width: 100%;
  appearance: none;
  background-color: white;
  color: #1a202c;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #90cdf4;
    box-shadow: 0 0 0 3px rgba(144, 205, 244, 0.3);
  }
`;

const InputWithIcon = styled.div`
  position: relative;
`;

const InputIcon = styled.span`
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
  pointer-events: none;
`;

const SelectArrow = styled(FaChevronDown)`
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
  pointer-events: none;
  font-size: 0.875rem;
`;

const CheckboxGroup = styled.div`
  margin-top: 0.5rem;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  user-select: none;
  color: #4a5568;
  font-size: 0.9375rem;
`;

const CheckboxInput = styled.input`
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
`;

const CheckboxCustom = styled.span`
  position: relative;
  height: 1.25rem;
  width: 1.25rem;
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  transition: all 0.2s ease;
  flex-shrink: 0;

  ${CheckboxLabel}:hover & {
    border-color: #2c4f7c;
  }

  ${CheckboxInput}:checked ~ & {
    background-color: #2c4f7c;
    border-color: #2c4f7c;
  }

  &:after {
    content: "";
    position: absolute;
    display: none;
    left: 7px;
    top: 3px;
    width: 5px;
    height: 10px;
    border: solid white;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }

  ${CheckboxInput}:checked ~ &:after {
    display: block;
  }
`;

const Alert = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  font-weight: 500;
  font-size: 0.9375rem;
`;

const AlertError = styled(Alert)`
  background-color: #fff5f5;
  color: #e53e3e;
  border-left: 4px solid #e53e3e;
`;

const AlertSuccess = styled(Alert)`
  background-color: #f0fff4;
  color: #38a169;
  border-left: 4px solid #38a169;
`;

const FormActions = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  justify-content: flex-end;

  @media (max-width: 768px) {
    flex-direction: column-reverse;
  }
`;

const Button = styled.button`
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const PrimaryButton = styled(Button)`
  background-color: #1a365d;
  color: white;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:hover {
    background-color: #2c4f7c;
  }

  &:active {
    background-color: #2b6cb0;
  }

  &:disabled {
    background-color: #bee3f8;
    cursor: not-allowed;
  }
`;

const SecondaryButton = styled(Button)`
  background-color: white;
  color: #4a5568;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

  &:hover {
    background-color: #f7fafc;
    border-color: #cbd5e0;
  }

  &:active {
    background-color: #edf2f7;
  }
`;

const Spinner = styled.span`
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: ${keyframes`
    to { transform: rotate(360deg); }
  `} 1s ease-in-out infinite;
`;

const Hint = styled.small`
  color: #718096;
  font-size: 0.8125rem;
  margin-top: 0.25rem;
  display: block;
`;

const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

const BUFFER_OPTIONS = [0, 10, 15, 20, 30, 60];

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

// Component
const ScheduleMeeting = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const lawyerId = currentUser?._id || localStorage.getItem('lawyerId');
  const BACKEND_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1').replace(/\/+$/, '');
  const token = localStorage.getItem('token') || localStorage.getItem('authToken');

  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    duration: '',
    location: '',
    meetingType: '',
    participants: '',
    relatedCase: '',
    description: '',
    reminder: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [casesData, setCasesData] = useState([]);
  const [freeSlots, setFreeSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);      // <-- new state for available slots
  const [activeField, setActiveField] = useState(null);
  
  // --- Weekly Availability State ---
  const [availability, setAvailability] = useState([]); // [{ day_of_week, available_slots, timezone }]
  const [bufferTime, setBufferTime] = useState(0);
  const [holidays, setHolidays] = useState([]); // Array of Date objects
  const [newSlot, setNewSlot] = useState({}); // { [day]: { start: '', end: '', mode: 'in-person' } }
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [savingAvailability, setSavingAvailability] = useState(false);

  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Fetch “cases” (unchanged)
  useEffect(() => {
    // Simulate API call to fetch cases
    const fetchCases = async () => {
      try {
        // In a real app, you would fetch from your API
        const mockCases = [
          { id: 1, title: 'Wilson v. State' },
          { id: 2, title: 'Hernandez Estate' },
          { id: 3, title: 'Johnson Contract Dispute' },
          { id: 4, title: 'Davis Family Trust' },
          { id: 5, title: 'Rivera Immigration Case' }
        ];
        setCasesData(mockCases);
      } catch (err) {
        console.error('Error fetching cases:', err);
      }
    };
    fetchCases();
  }, []);

  // ─── NEW: Whenever the date changes, fetch available slots for that lawyer ───
  useEffect(() => {
    const fetchFreeSlots = async () => {
      if (!formData.date) {
        setFreeSlots([]);
        return;
      }
      setLoadingSlots(true);
   try {
       const response = await axios.get(
         `${BACKEND_URL}/availability/${lawyerId}?date=${formData.date}`,
         { headers: { Authorization: `Bearer ${token}` } }
       );
     setFreeSlots(response.data.slots || []);
     } catch (err) {
       console.error('Error fetching free slots:', err);
       setFreeSlots([]); // fallback
     } finally {
      setLoadingSlots(false);
     }
    };

    fetchFreeSlots();
  }, [formData.date, lawyerId]);

  // --- Fetch Weekly Availability on Mount ---
  useEffect(() => {
    const fetchAvailability = async () => {
      setLoadingAvailability(true);
      try {
        const today = new Date().toISOString().split('T')[0];
        const response = await axios.get(
          `${BACKEND_URL}/availability/${lawyerId}?date=${today}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setAvailability(Array.isArray(response.data) ? response.data : []);
        // TODO: Fetch buffer time and holidays if supported by backend
      } catch (err) {
        console.error('Error fetching availability:', err);
      } finally {
        setLoadingAvailability(false);
      }
    };
    fetchAvailability();
  }, [lawyerId]);

  // Fetch appointments on mount
  useEffect(() => {
    async function fetchAppointments() {
      setAppointmentsLoading(true);
      try {
        const response = await axios.get(
          `${BACKEND_URL}/appointments/lawyer?date=${selectedDate}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setAppointments(response.data.appointments || []);
      } catch (err) {
        setAppointments([]);
      } finally {
        setAppointmentsLoading(false);
      }
    }
    fetchAppointments();
  }, [selectedDate, lawyerId]);

  // Map appointments to calendar events
  const calendarEvents = (appointments || []).map(appt => ({
    title: appt.clientName || appt.client?.name || 'Appointment',
    start: new Date(appt.start_datetime || appt.start),
    end: new Date(appt.end_datetime || appt.end),
    allDay: false,
    resource: appt
  }));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFocus = (fieldName) => {
    setActiveField(fieldName);
  };

  const handleBlur = () => {
    setActiveField(null);
  };

  // --- Add Slot ---
  const handleAddSlot = async (dayIdx) => {
    const slot = newSlot[dayIdx];
    if (!slot || !slot.start || !slot.end) return;
    setSavingAvailability(true);
    try {
      const dayAvail = availability[dayIdx] || { day_of_week: dayIdx, available_slots: [], timezone: 'UTC' };
      
      // Ensure mode is set
      const mode = slot.mode || 'in-person';
      // --- Generate individual 30-minute slots from the time range ---
      const newSlots = [];
      let current = dayjs(`2000-01-01T${slot.start}`);
      const end = dayjs(`2000-01-01T${slot.end}`);

      while (current.isBefore(end)) {
        newSlots.push(`${current.format('HH:mm')}|${mode}`);
        current = current.add(30, 'minute');
      }
      
      const updatedSlots = [...dayAvail.available_slots, ...newSlots];

      await axios.post(`${BACKEND_URL}/availability/lawyer`, {
        lawyer_id: lawyerId,
        day_of_week: dayIdx,
        available_slots: updatedSlots,
        timezone: dayAvail.timezone
      }, { headers: { Authorization: `Bearer ${token}` } });
      setAvailability(avail => Array.isArray(avail) ? avail.map((a, i) => i === dayIdx ? { ...a, available_slots: updatedSlots } : a) : []);
      setNewSlot(ns => ({ ...ns, [dayIdx]: { start: '', end: '', mode: 'in-person' } }));
    } catch (err) {
      console.error('Error adding slot:', err);
    } finally {
      setSavingAvailability(false);
    }
  };

  // --- Remove Slot ---
  const handleRemoveSlot = async (dayIdx, slotIdx) => {
    setSavingAvailability(true);
    try {
      const dayAvail = availability[dayIdx];
      const updatedSlots = dayAvail.available_slots.filter((_, i) => i !== slotIdx);
      await axios.post(`${BACKEND_URL}/availability/lawyer`, {
        lawyer_id: lawyerId,
        day_of_week: dayIdx,
        available_slots: updatedSlots,
        timezone: dayAvail.timezone
      }, { headers: { Authorization: `Bearer ${token}` } });
      setAvailability(avail => Array.isArray(avail) ? avail.map((a, i) => i === dayIdx ? { ...a, available_slots: updatedSlots } : a) : []);
    } catch (err) {
      console.error('Error removing slot:', err);
    } finally {
      setSavingAvailability(false);
    }
  };

  // --- Buffer Time Change ---
  const handleBufferChange = (e) => {
    setBufferTime(Number(e.target.value));
    // TODO: Save buffer time to backend if supported
  };

  // --- Holiday Picker ---
  const handleAddHoliday = (date) => {
    if (!date) return;
    setHolidays(prev => [...prev, date]);
    // TODO: Save to backend if supported
  };
  const handleRemoveHoliday = (idx) => {
    setHolidays(prev => prev.filter((_, i) => i !== idx));
    // TODO: Remove from backend if supported
  };

  // ───────────────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    // Basic validation
    if (!formData.title || !formData.date || !formData.time) {
      setError('Please fill in all required fields');
      setIsSubmitting(false);
      return;
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const calendarEvent = {
        title: formData.title,
        date: formData.date,
        time: formData.time,
        duration: formData.duration,
        location: formData.location,
        description: formData.description,
        participants: formData.participants.split(',').map(p => p.trim()),
        relatedCase: formData.relatedCase
      };

      console.log('📤 Posting payload:', calendarEvent);
      const response = await axios.post(
       `${ BACKEND_URL}/appointments`,
        calendarEvent,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log('📥 Response from backend:', response.data);

      const appointmentFromBackend = response.data.appointment;
      // Build the object that CalendarPage expects for `newEvent`
      const newEvent = {
        _id:            appointmentFromBackend._id,
        start_datetime: appointmentFromBackend.start_datetime,
        end_datetime:   appointmentFromBackend.end_datetime,
        mode:           appointmentFromBackend.mode,
        notes:          appointmentFromBackend.notes
      };

      setSuccess('Meeting scheduled successfully! Redirecting...');
      setTimeout(() => {
        navigate('/dashboard', { 
          state: { 
            success:  true,
            message:  `Meeting "${formData.title}" scheduled successfully`,
            newEvent  // pass the real appointment object
          }
        });
      }, 1500);

    } catch (err) {
      console.error('Error scheduling meeting:', err);
      if (err.response?.status === 409) {
        setError('That time slot is already booked.');
      } else {
        setError(err.message || 'Failed to schedule meeting. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  // ───────────────────────────────────────────────────────────────────────────

  return (
    <ScheduleMeetingContainer>
      <BackButton onClick={() => navigate(-1)}>
        <FaArrowLeft /> Back to Dashboard
      </BackButton>
      
      {/* --- Weekly Availability Management Section --- */}
      <ScheduleMeetingCard style={{
  marginBottom: '2rem',
  background: '#f9fafb',
  boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
  border: 'none'
}}>
        <h2 style={{
          fontWeight: 800,
          fontSize: '2.2rem',
          color: '#1e293b',
          marginBottom: '1.5rem',
          letterSpacing: '-1px'
        }}>
          Weekly Availability Management
        </h2>
        <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: 16 }}>
          <label style={{ fontWeight: 600, color: '#334155' }}>
            Buffer Time Between Appointments:
          </label>
          <select
            value={bufferTime}
            onChange={handleBufferChange}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: '1rem',
              background: '#fff',
              color: '#1e293b'
            }}
          >
            {BUFFER_OPTIONS.map(opt => (
              <option key={opt} value={opt}>{opt} min</option>
            ))}
          </select>
          <span style={{ color: '#64748b', fontSize: '0.95rem' }}>(Not yet saved to backend)</span>
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '2rem',
          marginBottom: '2rem'
        }}>
          {WEEKDAYS.map((day, idx) => (
            <div key={day} style={{
              background: '#fff',
              borderRadius: 10,
              boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
              padding: '1.25rem',
              minWidth: 200,
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}>
              <h4 style={{
                marginBottom: 12,
                color: '#2563eb',
                fontWeight: 700,
                fontSize: '1.1rem',
                letterSpacing: '-0.5px'
              }}>{day}</h4>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                <input
                  type="time"
                  value={newSlot[idx]?.start || ''}
                  onChange={e => setNewSlot(ns => ({ ...ns, [idx]: { ...ns[idx], start: e.target.value } }))}
                  style={{ width: 90, padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '1rem' }}
                  placeholder="Start"
                />
                <span style={{ fontWeight: 600, color: '#64748b' }}>to</span>
                <input
                  type="time"
                  value={newSlot[idx]?.end || ''}
                  onChange={e => setNewSlot(ns => ({ ...ns, [idx]: { ...ns[idx], end: e.target.value } }))}
                  style={{ width: 90, padding: '0.4rem 0.5rem', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '1rem' }}
                  placeholder="End"
                />
                {/* Mode Selector */}
                <div className="form-group">
                  <label htmlFor={`mode-${idx}`}>Mode</label>
                  <select
                    id={`mode-${idx}`}
                    value={newSlot[idx]?.mode || 'in-person'}
                    onChange={e => setNewSlot(ns => ({
                      ...ns,
                      [idx]: { ...ns[idx], mode: e.target.value || 'in-person' }
                    }))}
                  >
                    <option value="in-person">In Person</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddSlot(idx)}
                  disabled={savingAvailability}
                  style={{
                    background: '#22c55e',
                    border: 'none',
                    color: '#fff',
                    borderRadius: '50%',
                    width: 32,
                    height: 32,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem',
                    cursor: 'pointer',
                    boxShadow: '0 1px 4px rgba(34,197,94,0.08)'
                  }}
                  title="Add slot"
                >
                  <FaPlusCircle />
                </button>
              </div>
              <ul style={{ paddingLeft: 0, listStyle: 'none', marginBottom: 10 }}>
                {(availability[idx]?.available_slots || []).map((slot, slotIdx) => (
                  <li key={slotIdx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: 6,
                    background: '#f1f5f9',
                    borderRadius: 6,
                    padding: '0.25rem 0.5rem'
                  }}>
                    <span style={{ flex: 1, color: '#334155' }}>{slot}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx, slotIdx)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        fontSize: '1.1rem',
                        marginLeft: 6
                      }}
                      title="Remove slot"
                    >
                      <FaTrash />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div style={{ marginTop: '2rem' }}>
          <label style={{ fontWeight: 600, color: '#334155' }}>Mark Holidays/Unavailable Dates:</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
            <DatePicker
              selected={null}
              onChange={handleAddHoliday}
              placeholderText="Select date"
              minDate={new Date()}
              dateFormat="yyyy-MM-dd"
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: '1rem'
              }}
            />
            <span style={{ color: '#64748b', fontSize: '0.95rem' }}>(Not yet saved to backend)</span>
          </div>
          <ul style={{ paddingLeft: 0, listStyle: 'none', marginTop: 10, display: 'flex', gap: 10 }}>
            {holidays.map((date, idx) => (
              <li key={idx} style={{
                background: '#fbbf24',
                color: '#fff',
                padding: '4px 14px',
                borderRadius: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontWeight: 600
              }}>
                {date.toLocaleDateString()}
                <button
                  type="button"
                  onClick={() => handleRemoveHoliday(idx)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '1.1rem',
                    marginLeft: 4
                  }}
                  title="Remove holiday"
                >
                  <FaCalendarTimes />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </ScheduleMeetingCard>
      {/* --- End Weekly Availability Management Section --- */}
      
      {/* --- Calendar View Section --- */}
      <ScheduleMeetingCard style={{ marginBottom: '2rem', background: '#f9fafb', boxShadow: '0 4px 24px rgba(0,0,0,0.07)', border: 'none' }}>
        <h2 style={{ fontWeight: 800, fontSize: '2.2rem', color: '#1e293b', marginBottom: '1.5rem', letterSpacing: '-1px' }}>
          Calendar View (Week)
        </h2>
        <div style={{ minHeight: 400, background: '#fff', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.04)', padding: '2rem' }}>
          <Calendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 350 }}
            views={['week', 'day']}
            defaultView="week"
            onNavigate={date => setSelectedDate(date.toISOString().split('T')[0])}
          />
        </div>
      </ScheduleMeetingCard>

      {/* --- Appointment Management Section --- */}
      <ScheduleMeetingCard style={{ marginBottom: '2rem', background: '#f9fafb', boxShadow: '0 4px 24px rgba(0,0,0,0.07)', border: 'none' }}>
        <h2 style={{ fontWeight: 800, fontSize: '2.2rem', color: '#1e293b', marginBottom: '1.5rem', letterSpacing: '-1px' }}>
          Appointment Management
        </h2>
        <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.04)', padding: '2rem' }}>
          {/* Replace mock data with real appointments */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
            <thead>
              <tr style={{ background: '#f1f5f9', color: '#334155' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Date</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Time</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Client</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '0.75rem', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointmentsLoading ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>Loading...</td></tr>
              ) : (appointments.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>No appointments found.</td></tr>
              ) : appointments.map(appt => (
                <tr key={appt._id || appt.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.75rem' }}>{appt.start_datetime ? new Date(appt.start_datetime).toLocaleDateString() : ''}</td>
                  <td style={{ padding: '0.75rem' }}>{appt.start_datetime && appt.end_datetime ? `${new Date(appt.start_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(appt.end_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}</td>
                  <td style={{ padding: '0.75rem' }}>{appt.clientName || appt.client?.name || '-'}</td>
                  <td style={{ padding: '0.75rem' }}>{appt.status || '-'}</td>
                  <td style={{ padding: '0.75rem' }}>
                    {appt.status === 'pending' && (
                      <>
                        <button style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 6, padding: '0.4rem 0.9rem', marginRight: 6, cursor: 'pointer' }}>Accept</button>
                        <button style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, padding: '0.4rem 0.9rem', marginRight: 6, cursor: 'pointer' }}>Decline</button>
                      </>
                    )}
                    <button style={{ background: '#fbbf24', color: '#fff', border: 'none', borderRadius: 6, padding: '0.4rem 0.9rem', marginRight: 6, cursor: 'pointer' }}>Cancel</button>
                    <button style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '0.4rem 0.9rem', cursor: 'pointer' }}>Reschedule</button>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </ScheduleMeetingCard>
      {/* --- End Appointment Management Section --- */}
      
      <ScheduleMeetingCard>
        <MeetingHeader>
          <h2>Schedule a Meeting</h2>
          <p>Enter meeting details to add to your calendar</p>
        </MeetingHeader>
        
        {error && <AlertError>{error}</AlertError>}
        {success && <AlertSuccess>{success}</AlertSuccess>}
        
        <Form onSubmit={handleSubmit}>
          <FormGroup $active={activeField === 'title'}>
            <Label htmlFor="title">Meeting Title <Required>*</Required></Label>
            <Input 
              type="text" 
              id="title" 
              name="title" 
              value={formData.title}
              onChange={handleChange}
              onFocus={() => handleFocus('title')}
              onBlur={handleBlur}
              required
              placeholder="E.g., Client Consultation, Case Review"
            />
          </FormGroup>
          
          <FormRow>
            <FormGroup $active={activeField === 'date'}>
              <Label htmlFor="date">Date <Required>*</Required></Label>
              <Input 
                type="date" 
                id="date" 
                name="date" 
                value={formData.date}
                onChange={handleChange}
                onFocus={() => handleFocus('date')}
                onBlur={handleBlur}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </FormGroup>
            <FormGroup $active={activeField === 'time'}>
              <Label htmlFor="time">Time <Required>*</Required></Label>
              <SelectWrapper>
                <Select
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  onFocus={() => handleFocus('time')}
                  onBlur={handleBlur}
                  required
                >
                 <option value="" disabled>
                  {loadingSlots
                    ? 'Loading slots…'
                    : formData.date && freeSlots.length === 0
                       ? 'No available slots'
                       : freeSlots.length > 0
                         ? 'Select a time'
                         : 'Choose date first'}
                 </option>
                  {freeSlots.map(slot => (
                    <option key={slot.start} value={slot.start}>
                      {slot.start} – {slot.end} ({slot.mode})
                    </option>
                  ))}
                </Select>
                <SelectArrow />
              </SelectWrapper>
            </FormGroup>
          </FormRow>
          
          <FormRow>
            <FormGroup $active={activeField === 'duration'}>
              <Label htmlFor="duration">Duration</Label>
              <SelectWrapper>
                <Select 
                  id="duration" 
                  name="duration" 
                  value={formData.duration}
                  onChange={handleChange}
                  onFocus={() => handleFocus('duration')}
                  onBlur={handleBlur}
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                  <option value="120">2 hours</option>
                  <option value="180">3 hours</option>
                  <option value="240">4 hours</option>
                </Select>
                <SelectArrow />
              </SelectWrapper>
            </FormGroup>
            <FormGroup $active={activeField === 'meetingType'}>
              <Label htmlFor="meetingType">Meeting Type</Label>
              <SelectWrapper>
                <Select 
                  id="meetingType" 
                  name="meetingType" 
                  value={formData.meetingType}
                  onChange={handleChange}
                  onFocus={() => handleFocus('meetingType')}
                  onBlur={handleBlur}
                >
                  <option value="in-person">In-Person</option>
                  <option value="virtual">Virtual (Video Call)</option>
                  <option value="phone">Phone Call</option>
                  <option value="court">Court Appearance</option>
                  <option value="deposition">Deposition</option>
                </Select>
                <SelectArrow />
              </SelectWrapper>
            </FormGroup>
          </FormRow>
          
          <FormGroup $active={activeField === 'location'}>
            <Label htmlFor="location">Location</Label>
            <InputWithIcon>
              <Input 
                type="text" 
                id="location" 
                name="location" 
                value={formData.location}
                onChange={handleChange}
                onFocus={() => handleFocus('location')}
                onBlur={handleBlur}
                placeholder={formData.meetingType === 'virtual' ? 'Zoom Link / Meeting ID' : 'Physical Address / Room Number'}
              />
              <InputIcon as={FaMapMarkerAlt} />
            </InputWithIcon>
          </FormGroup>
          
          <FormGroup $active={activeField === 'participants'}>
            <Label htmlFor="participants">Participants</Label>
            <InputWithIcon>
              <Input 
                type="text" 
                id="participants" 
                name="participants" 
                value={formData.participants}
                onChange={handleChange}
                onFocus={() => handleFocus('participants')}
                onBlur={handleBlur}
                placeholder="E.g., John Smith, Jane Doe, Expert Witness"
              />
              <InputIcon as={FaUsers} />
            </InputWithIcon>
            <Hint>Separate names with commas</Hint>
          </FormGroup>
          
          <FormGroup $active={activeField === 'relatedCase'}>
            <Label htmlFor="relatedCase">Related Case</Label>
            <SelectWrapper>
              <Select 
                id="relatedCase" 
                name="relatedCase" 
                value={formData.relatedCase}
                onChange={handleChange}
                onFocus={() => handleFocus('relatedCase')}
                onBlur={handleBlur}
              >
                <option value="">Not Related to a Case</option>
                {casesData.map(caseItem => (
                  <option key={caseItem.id} value={caseItem.id}>
                    {caseItem.title}
                  </option>
                ))}
              </Select>
              <InputIcon as={FaFileAlt} />
              <SelectArrow />
            </SelectWrapper>
          </FormGroup>
          
          <FormGroup $active={activeField === 'description'}>
            <Label htmlFor="description">Meeting Description</Label>
            <TextArea 
              id="description" 
              name="description" 
              rows="3" 
              value={formData.description}
              onChange={handleChange}
              onFocus={() => handleFocus('description')}
              onBlur={handleBlur}
              placeholder="Meeting agenda, topics to discuss, preparation notes, etc."
            />
          </FormGroup>
          
          <CheckboxGroup>
            <CheckboxLabel>
              <CheckboxInput 
                type="checkbox" 
                name="reminder" 
                checked={formData.reminder}
                onChange={handleChange}
              />
              <CheckboxCustom />
              Set reminder notification (15 minutes before meeting)
            </CheckboxLabel>
          </CheckboxGroup>
          
          <FormActions>
            <SecondaryButton 
              type="button" 
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton 
              type="submit" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Spinner />
                  Scheduling...
                </>
              ) : 'Schedule Meeting'}
            </PrimaryButton>
          </FormActions>
        </Form>
      </ScheduleMeetingCard>
    </ScheduleMeetingContainer>
  );
};

export default ScheduleMeeting;
