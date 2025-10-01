import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import ClientNavbar from '../../../components/navbars/ClientNavbar';
import { useAuth } from '../../../context/client/AuthContext';
import '../../../styles/pages/bookappointment.css';

const BookAppointment = () => {
  const { lawyerId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [consultation, setConsultation] = useState({
    caseType: '',
    description: '',
    preferredMode: 'video',
  });

  // Get the next 14 days for date selection
  const getNextTwoWeeks = () => {
    const dates = [];
    const today = new Date();

    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }

    return dates;
  };

  // Fetch lawyer details with state fallback
  useEffect(() => {
    const fetchLawyerDetails = async () => {
      try {
        setLoading(true);
        setError('');

        // Check if we have lawyer data from navigation state first
        if (location.state?.lawyer) {
          console.log('Using lawyer data from navigation state');
          setLawyer(location.state.lawyer);
          setLoading(false);
          return;
        }

        // Fallback: Fetch from API if no state or on page refresh
        console.log('Fetching lawyer data from API for ID:', lawyerId);

        if (!lawyerId) {
          throw new Error('No lawyer ID provided');
        }

        const response = await fetch(`/api/v1/lawyers/${lawyerId}`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('Response is not JSON');
        }
        const data = await response.json();

        setLawyer(data);
      } catch (err) {
        console.error('Error fetching lawyer details:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchLawyerDetails();
  }, [lawyerId, location.state]);

  // Generate mock time slots (temporary solution)
  const generateMockTimeSlots = () => {
    const slots = [];
    const times = [
      '09:00', '10:00', '11:00', '12:00',
      '14:00', '15:00', '16:00', '17:00'
    ];

    return times.map(time => ({
      start: time,
      end: time.split(':')[0] + ':30', // 30 min slots
      mode: 'video',
      available: true
    }));
  };

  // Fetch available time slots when date changes
  useEffect(() => {
    const fetchAvailableSlots = async () => {
      if (!selectedDate || !lawyerId) return;

      try {
        // Use v1 availability route which expects lawyerId param
        const response = await fetch(`/api/v1/availability/${lawyerId}?date=${selectedDate}`);
        const data = await response.json();
        console.log('API Response data:', data);

        // IMPROVED: Better slots parsing with debugging
        let slots = [];
        console.log('=== SLOTS PARSING DEBUG ===');
        console.log('Raw data type:', typeof data);
        console.log('Is array?', Array.isArray(data));
        console.log('Data keys:', Object.keys(data || {}));
        console.log('Data structure:', JSON.stringify(data, null, 2));
        
        if (Array.isArray(data)) {
          slots = data;
          console.log('✅ Using data as direct array');
        } else if (data && Array.isArray(data.slots)) {
          slots = data.slots;
          console.log('✅ Using data.slots array');
        } else if (data && Array.isArray(data.availableSlots)) {
          slots = data.availableSlots;
          console.log('✅ Using data.availableSlots array');
        } else if (data && data.data && Array.isArray(data.data)) {
          slots = data.data;
          console.log('✅ Using data.data array');
        } else if (data && data.success && Array.isArray(data.timeSlots)) {
          slots = data.timeSlots;
          console.log('✅ Using data.timeSlots array');
        } else {
          console.log('❌ No recognizable slots array found');
          console.log('Available properties:', Object.keys(data || {}));
        }

        console.log('Parsed slots count:', slots.length);
        console.log('First slot sample:', slots[0]);
        console.log('=== END SLOTS DEBUG ===');

        // Normalize slot structure if needed
        const normalizedSlots = slots.map((slot, index) => {
          if (typeof slot === 'string') {
            // If slot is just a time string
            return {
              start: slot,
              end: slot, // Will be calculated if needed
              available: true
            };
          } else if (slot && typeof slot === 'object') {
            // If slot is an object, try to extract time
            return {
              start: slot.start || slot.time || slot.startTime || slot.slot,
              end: slot.end || slot.endTime,
              available: slot.available !== false,
              mode: slot.mode
            };
          }
          return null;
        }).filter(Boolean); // Remove null entries

        console.log('Normalized slots:', normalizedSlots);

        // If no slots found after parsing, use mock data
        if (normalizedSlots.length === 0) {
          console.log('No slots found after parsing, using mock data');
          const mockSlots = generateMockTimeSlots();
          setAvailableSlots(mockSlots);
        } else {
          setAvailableSlots(normalizedSlots);
        }

      } catch (err) {
        console.error('Error fetching slots, using mock data:', err);
        // Use mock data on error
        const mockSlots = generateMockTimeSlots();
        setAvailableSlots(mockSlots);
      }
    };

    fetchAvailableSlots();
  }, [selectedDate, lawyerId, currentUser]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setConsultation({
      ...consultation,
      [name]: value,
    });
  };

  const handleDateSelect = (date) => {
    const formattedDate = date.toISOString().split('T')[0];
    setSelectedDate(formattedDate);
    setSelectedTime(''); // Reset time when date changes
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedDate || !selectedTime) {
      setError('Please select both date and time for your appointment');
      return;
    }

    if (!currentUser) {
      setError('You must be logged in to book an appointment');
      return;
    }

    try {
      setLoading(true);
      setError(''); // Clear any previous errors
      
      // Create appointment data
      const appointmentData = {
        lawyer_id: lawyer._id || lawyer.id,
        client_id: currentUser.id || currentUser._id,
        date: selectedDate,
        time: selectedTime,
        notes: consultation.description,
        mode: consultation.preferredMode,
        caseType: consultation.caseType
      };

      // Get token
      const token = localStorage.getItem('token') || currentUser?.token;
      
      console.log('📤 Sending appointment data:', appointmentData);
      console.log('📤 Using token:', !!token);
      console.log('📤 Lawyer object:', lawyer);
      console.log('📤 Current user:', currentUser);
      
      // FIXED: Better appointment creation with improved error handling
      const response = await fetch('/api/v1/appointments/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` })
        },
        body: JSON.stringify({
          lawyer_id: lawyerId,                 // backend expects snake_case
          date: selectedDate,
          time: selectedTime,
          mode: consultation.preferredMode,    // used by backend
          notes: consultation.description,     // map description -> notes for backend
          caseType: consultation.caseType
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.log('❌ Response not OK:', response.status, response.statusText);
        const errorMessage = responseData?.error || responseData?.message || `HTTP error! status: ${response.status}`;
        throw new Error(errorMessage);
      }

      // FIXED: Better appointment ID extraction with multiple fallbacks
      let appointmentId = null;
      
      console.log('=== APPOINTMENT ID EXTRACTION ===');
      console.log('Response data:', responseData);
      console.log('Response data type:', typeof responseData);
      
      if (responseData) {
        // Try multiple possible ID fields
        appointmentId = responseData._id || 
                      responseData.id || 
                      responseData.appointmentId ||
                      (responseData.appointment && (responseData.appointment._id || responseData.appointment.id)) ||
                      (responseData.data && (responseData.data._id || responseData.data.id));
        
        console.log('Extracted appointment ID:', appointmentId);
      }

      if (!appointmentId) {
        console.error('❌ No appointment ID found in response:', responseData);
        console.log('Available response keys:', Object.keys(responseData || {}));
        throw new Error('Appointment created but no ID returned from server');
      }

      console.log('✅ Successfully created appointment with ID:', appointmentId);

      // FIXED: Navigate with proper appointment ID and additional state
      navigate(`/dashboard/payments/${appointmentId}`, {
        state: { 
          appointment: responseData.appointment || responseData,
          appointmentId: appointmentId,
          lawyer: lawyer,
          appointmentData: appointmentData
        }
      });

    } catch (error) {
      console.error('❌ Error creating appointment:', error);
      setError(error.message || 'Failed to create appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Loading lawyer details...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  // No lawyer found
  if (!lawyer) {
    return (
      <div className="error-container">
        <h2>Lawyer Not Found</h2>
        <p>
          The lawyer you are looking for does not exist or has been removed.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/find-lawyer')}
        >
          Find Another Lawyer
        </button>
      </div>
    );
  }

  // Helper function to get lawyer name consistently
  const getLawyerName = () => {
    if (lawyer.firmName) return lawyer.firmName;
    if (lawyer.firstName || lawyer.lastName) {
      return `${lawyer.firstName || ''} ${lawyer.lastName || ''}`.trim();
    }
    return 'Unknown Lawyer';
  };

  // Helper function to get lawyer specialties consistently  
  const getLawyerSpecialties = () => {
    if (Array.isArray(lawyer.specialties) && lawyer.specialties.length > 0) {
      return lawyer.specialties.join(', ');
    }
    return lawyer.specialization || 'General Practice';
  };

  return (
    <>
      <ClientNavbar />
      <div className="book-appointment-page">
        <div className="lawyer-preview">
          <div className="lawyer-card">
            <div className="lawyer-image">
              <img src={lawyer.profileImage || '/api/placeholder/150/150'} alt={lawyer.name} />
            </div>
            <div className="lawyer-info">
              <h2>{lawyer.name}</h2>
              <p className="lawyer-specialty">{lawyer.specialties.join(', ')}</p>
              <div className="lawyer-rating">
                <span className="stars">{'★'.repeat(Math.floor(lawyer.rating))}</span>
                <span className="rating-value">{lawyer.rating.toFixed(1)}</span>
                <span className="reviews-count">({lawyer.reviewsCount} reviews)</span>
              </div>
              <p className="lawyer-experience">
                <strong>Experience:</strong> {lawyer.yearsOfExperience || lawyer.experience || 'N/A'} years
              </p>
              <p className="lawyer-fees">
                <strong>Consultation Fee:</strong> ${lawyer.consultationFee}/hour
              </p>
            </div>
          </div>
        </div>

        <div className="appointment-form-container">
          <h2>Book an Appointment</h2>
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit} className="appointment-form">
            <div className="form-section">
              <h3>Case Information</h3>

              <div className="form-group">
                <label htmlFor="caseType">Case Type</label>
                <select
                  id="caseType"
                  name="caseType"
                  value={consultation.caseType}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Case Type</option>
                  <option value="family">Family Law</option>
                  <option value="criminal">Criminal Defense</option>
                  <option value="civil">Civil Litigation</option>
                  <option value="property">Property Law</option>
                  <option value="corporate">Corporate Law</option>
                  <option value="immigration">Immigration</option>
                  <option value="tax">Tax Law</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="description">
                  Brief Description of Your Case
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={consultation.description}
                  onChange={handleInputChange}
                  rows="5"
                  placeholder="Please describe your case and any questions you have for the lawyer..."
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="preferredMode">
                  Preferred Consultation Mode
                </label>
                <div className="consultation-mode-options">
                  <label
                    className={`mode-option ${consultation.preferredMode === 'video' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="preferredMode"
                      value="video"
                      checked={consultation.preferredMode === 'video'}
                      onChange={handleInputChange}
                    />
                    <span className="mode-icon">📹</span>
                    <span>Video Call</span>
                  </label>

                  <label
                    className={`mode-option ${consultation.preferredMode === 'audio' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="preferredMode"
                      value="audio"
                      checked={consultation.preferredMode === 'audio'}
                      onChange={handleInputChange}
                    />
                    <span className="mode-icon">📞</span>
                    <span>Audio Call</span>
                  </label>

                  <label
                    className={`mode-option ${consultation.preferredMode === 'chat' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="preferredMode"
                      value="chat"
                      checked={consultation.preferredMode === 'chat'}
                      onChange={handleInputChange}
                    />
                    <span className="mode-icon">💬</span>
                    <span>Chat</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Select Date & Time</h3>

              <div className="date-selection">
                <h4>Available Dates</h4>
                <div
                  className="date-scroller"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                    marginBottom: '1rem',
                  }}
                >
                  {getNextTwoWeeks().map((date) => {
                    const formattedDate = date.toISOString().split('T')[0];
                    return (
                      <button
                        key={formattedDate}
                        type="button"
                        className={`date-option${selectedDate === formattedDate ? ' selected' : ''}`}
                        style={{
                          padding: '0.5rem 1rem',
                          borderRadius: '6px',
                          border:
                            selectedDate === formattedDate
                              ? '2px solid #b85c2b'
                              : '1px solid #cfd8e3',
                          background:
                            selectedDate === formattedDate ? '#f5e7df' : '#fff',
                          color:
                            selectedDate === formattedDate
                              ? '#b85c2b'
                              : '#1a365d',
                          fontWeight:
                            selectedDate === formattedDate ? 600 : 400,
                          cursor: 'pointer',
                          marginBottom: '0.5rem',
                        }}
                        onClick={() => handleDateSelect(date)}
                        aria-pressed={selectedDate === formattedDate}
                      >
                        <span
                          className="day-name"
                          style={{ display: 'block', fontSize: '0.9rem' }}
                        >
                          {date.toLocaleDateString('en-US', {
                            weekday: 'short',
                          })}
                        </span>
                        <span
                          className="day-number"
                          style={{
                            display: 'block',
                            fontSize: '1.1rem',
                            fontWeight: 600,
                          }}
                        >
                          {date.getDate()}
                        </span>
                        <span
                          className="month-name"
                          style={{
                            display: 'block',
                            fontSize: '0.85rem',
                            color: '#8a99b3',
                          }}
                        >
                          {date.toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedDate && (
                <div className="time-selection">
                  <h4>Available Time Slots</h4>
                  {availableSlots.length === 0 ? (
                    <p className="no-slots">
                      No time slots available for this date. Please select
                      another date.
                    </p>
                  ) : (
                    <div className="time-slots">
            {availableSlots.map(slot => (
                        <button
              key={`${slot.start}-${slot.end}-${slot.mode}`}
                          type="button"
              className={`time-slot ${selectedTime === slot.start ? 'selected' : ''}`}
              onClick={() => setSelectedTime(slot.start)}
                        >
                          {slot.start}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="appointment-summary">
              <h3>Appointment Summary</h3>
              <div className="summary-details">
                <p>
                  <strong>Lawyer:</strong> {getLawyerName()}
                </p>
                <p>
                  <strong>Lawyer ID:</strong> {lawyer._id || lawyer.id}
                </p>
                {selectedDate && (
                  <p>
                    <strong>Date:</strong>{' '}
                    {new Date(selectedDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                )}
                {selectedTime && (
                  <p>
                    <strong>Time:</strong> {selectedTime}
                  </p>
                )}
                <p>
                  <strong>Mode:</strong>{' '}
                  {consultation.preferredMode.charAt(0).toUpperCase() +
                    consultation.preferredMode.slice(1)}{' '}
                  Consultation
                </p>
                <p>
                  <strong>Fee:</strong> ${lawyer.consultationFee || lawyer.hourlyRate || 'N/A'}
                </p>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Creating Appointment...' : 'Proceed to Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default BookAppointment;