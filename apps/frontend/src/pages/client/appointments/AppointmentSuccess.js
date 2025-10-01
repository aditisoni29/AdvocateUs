import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ClientNavbar from '../../../components/navbars/ClientNavbar';

const AppointmentSuccess = () => {
  const navigate = useNavigate();
  const [appointmentData, setAppointmentData] = useState(null);

  useEffect(() => {
    // Get appointment data from storage
    const storedData = sessionStorage.getItem('appointmentData');
    if (storedData) {
      setAppointmentData(JSON.parse(storedData));
    } else {
      // If no data found, go back to find lawyer
      navigate('/find-lawyer');
    }
  }, [navigate]);

  const goToHome = () => {
    sessionStorage.removeItem('appointmentData');
    navigate('/');
  };

  const downloadCalendar = () => {
    if (!appointmentData) return;

    const startDate = new Date(`${appointmentData.date}T${appointmentData.time}:00`);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // Add 1 hour

    const formatDate = (date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const calendarData = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//AdvocateUs//EN',
      'BEGIN:VEVENT',
      'UID:' + Date.now() + '@advocateus.com',
      'DTSTART:' + formatDate(startDate),
      'DTEND:' + formatDate(endDate),
      'SUMMARY:Legal Consultation with ' + appointmentData.lawyer.name,
      'DESCRIPTION:' + appointmentData.mode + ' consultation appointment - Confirmation: #APT-2025-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
      'LOCATION:' + (appointmentData.mode === 'video' ? 'Video Call' : appointmentData.mode === 'audio' ? 'Phone Call' : 'Chat'),
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\n');

    const blob = new Blob([calendarData], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'appointment.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!appointmentData) {
    return (
      <>
        <ClientNavbar />
        <div className="loading-container" style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <div className="spinner-large" style={{
            width: '50px',
            height: '50px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #8B4513',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ marginTop: '20px', fontSize: '16px', color: '#666' }}>Loading...</p>
        </div>
        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
      </>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatMode = (mode) => {
    return mode.charAt(0).toUpperCase() + mode.slice(1) + ' Consultation';
  };

  const confirmationNumber = '#APT-2025-' + Math.floor(Math.random() * 10000).toString().padStart(4, '0');

  return (
    <>
      <ClientNavbar />
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px'
      }}>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
          padding: '40px 30px',
          maxWidth: '500px',
          width: '100%',
          textAlign: 'center'
        }}>
          {/* Success Icon */}
          <div style={{
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, #4CAF50, #45a049)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 30px',
            animation: 'checkmark 0.6s ease-in-out'
          }}>
            <svg style={{
              width: '30px',
              height: '30px',
              stroke: 'white',
              strokeWidth: '3',
              fill: 'none',
              strokeLinecap: 'round',
              strokeLinejoin: 'round'
            }} viewBox="0 0 24 24">
              <path d="M20 6L9 17L4 12"/>
            </svg>
          </div>

          <h1 style={{
            fontSize: '28px',
            fontWeight: '600',
            color: '#2c3e50',
            marginBottom: '15px'
          }}>
            Appointment Booked!
          </h1>

          <p style={{
            fontSize: '16px',
            color: '#666',
            marginBottom: '30px',
            lineHeight: '1.6'
          }}>
            Your appointment has been successfully scheduled. You will receive a confirmation email shortly with all the details.
          </p>

          <div style={{
            fontFamily: 'Courier New, monospace',
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#8B4513',
            background: '#fff3cd',
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid #ffeaa7',
            margin: '20px 0'
          }}>
            Confirmation: {confirmationNumber}
          </div>

          {/* Appointment Details */}
          <div style={{
            background: '#f8f9fa',
            borderRadius: '8px',
            padding: '20px',
            marginBottom: '30px',
            textAlign: 'left'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '12px', 
              paddingBottom: '8px', 
              borderBottom: '1px solid #e9ecef' 
            }}>
              <span style={{ fontWeight: '600', color: '#495057' }}>Lawyer:</span>
              <span style={{ color: '#333', fontWeight: '500' }}>{appointmentData.lawyer.name}</span>
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '12px', 
              paddingBottom: '8px', 
              borderBottom: '1px solid #e9ecef' 
            }}>
              <span style={{ fontWeight: '600', color: '#495057' }}>Date:</span>
              <span style={{ color: '#333', fontWeight: '500' }}>{formatDate(appointmentData.date)}</span>
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '12px', 
              paddingBottom: '8px', 
              borderBottom: '1px solid #e9ecef' 
            }}>
              <span style={{ fontWeight: '600', color: '#495057' }}>Time:</span>
              <span style={{ color: '#333', fontWeight: '500' }}>{appointmentData.time}</span>
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginBottom: '12px', 
              paddingBottom: '8px', 
              borderBottom: '1px solid #e9ecef' 
            }}>
              <span style={{ fontWeight: '600', color: '#495057' }}>Mode:</span>
              <span style={{ color: '#333', fontWeight: '500' }}>{formatMode(appointmentData.mode)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: '600', color: '#495057' }}>Fee:</span>
              <span style={{ color: '#333', fontWeight: '500' }}>${appointmentData.fee}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button 
              onClick={goToHome}
              style={{
                padding: '14px 30px',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                background: 'linear-gradient(135deg, #8B4513, #A0522D)',
                color: 'white',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(139, 69, 19, 0.3)';
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }}
            >
              Back to Home
            </button>
            
            <button 
              onClick={downloadCalendar}
              style={{
                padding: '14px 30px',
                border: '2px solid #dee2e6',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                background: 'transparent',
                color: '#6c757d',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f8f9fa';
                e.target.style.borderColor = '#adb5bd';
              }}
              onMouseOut={(e) => {
                e.target.style.background = 'transparent';
                e.target.style.borderColor = '#dee2e6';
              }}
            >
              Add to Calendar
            </button>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes checkmark {
            0% {
              transform: scale(0);
              opacity: 0;
            }
            50% {
              transform: scale(1.1);
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }
        `}
      </style>
    </>
  );
};

export default AppointmentSuccess;