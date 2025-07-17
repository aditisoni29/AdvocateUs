import {
  FaBuilding,
  FaCheckCircle,
  FaEnvelope,
  FaIdCard,
  FaMapMarkerAlt,
  FaPhone,
  FaStickyNote,
  FaUser,
  FaTags,
  FaFolder,
  FaHistory,
  FaComments,
  FaClock,
  FaCreditCard,
  FaCalendarPlus,
  FaFileInvoice
} from 'react-icons/fa';

import CommunicationLogs from './CommunicationLogs';
import ConsentHistory from './ConsentHistory';
import DocumentVault from './DocumentVault';
import TagManager from './TagManager';
import TimelineView from './TimelineView';

import '../../../styles/pages/clientmanagement.css';

const ClientDetails = ({
  client,
  onEdit,
  onBack,
  tags,
  setTags,
  availableTags,
  documents,
  setDocuments,
  isHighlighted = false,
  onAddPayment
}) => {
  if (!client) return null;

  function getCookie(name) {
  const cookieStr = document.cookie;
  const cookies = cookieStr.split(';');
  for (let cookie of cookies) {
    const [key, value] = cookie.trim().split('=');
    if (key === name) return decodeURIComponent(value);
  }
  return '';
}


const handleSaveChanges = async () => {
  const token = localStorage.getItem('token');
  const csrfToken = getCookie('XSRF-TOKEN'); // or check your backend for cookie name

  try {
  const res = await fetch(`${process.env.REACT_APP_API_BASE_URL}/api/v1/clients/${client._id}`, {
  method: 'PUT',
  credentials: 'include', // important to send cookies
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': getCookie('XSRF-TOKEN') // get CSRF token from cookies
  },
  body: JSON.stringify({ tags, documents })
});

// Helper to get cookie value
function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}


    const data = await res.json();

    if (!res.ok) {
      console.error('Server response:', data);
      alert(`Failed to save changes. ${data.message || 'Unknown error'}`);
    } else {
      alert('Changes saved successfully!');
    }
  } catch (error) {
    console.error(error);
    alert('Failed to save changes.');
  }
};


  return (
    <div
      className="main-content-area"
      style={{
        maxWidth: '1600px',
        width: '96%',
        margin: '2rem auto',
        background: '#fff',
        borderRadius: '1rem',
        boxShadow: isHighlighted
          ? '0 0 0 4px #3b82f6, 0 2px 16px rgba(0,0,0,0.08)'
          : '0 2px 8px rgba(0,0,0,0.05)',
        border: isHighlighted ? '2px solid #3b82f6' : 'none',
        transition: 'box-shadow 0.3s, border 0.3s',
        padding: '2.5rem 3rem',
      }}
    >
      <div className="client-details-container" style={{ boxShadow: 'none', background: 'transparent', padding: 0, maxWidth: '100%' }}>
        {/* Header */}
        <div className="header-section" style={{ marginBottom: '2rem' }}>
          <h2 className="page-title" style={{ fontSize: '2rem', fontWeight: 700, color: '#1f2937', margin: 0 }}>Client Details</h2>
          <div className="action-buttons" style={{ display: 'flex', gap: '1rem' }}>
            <button className="edit-btn" style={{ fontWeight: 600, fontSize: '1rem', padding: '0.6rem 1.5rem', borderRadius: '0.5rem' }} onClick={onEdit}>Edit</button>
            <button className="back-btn" style={{ fontWeight: 600, fontSize: '1rem', padding: '0.6rem 1.5rem', borderRadius: '0.5rem' }} onClick={onBack}>Back</button>
          </div>
        </div>

        {/* Basic Info Grid */}
        <div className="client-info-grid" style={{ display: 'flex', flexWrap: 'wrap', gap: '2.5rem', marginBottom: '2rem' }}>
          <div style={{ flex: 1, minWidth: 320 }}>
            <p className="info-item"><FaUser /><strong style={{ fontWeight: 700 }}>Name:</strong> <span style={{ fontWeight: 700 }}>{client.name}</span></p>
            <p className="info-item"><FaEnvelope /><strong style={{ fontWeight: 700 }}>Email:</strong> <span style={{ fontWeight: 700 }}>{client.email}</span></p>
            <p className="info-item"><FaPhone /><strong style={{ fontWeight: 700 }}>Phone:</strong> <span style={{ fontWeight: 700 }}>{client.phone}</span></p>
            <p className={`info-item status-${client.status}`}><FaCheckCircle /><strong style={{ fontWeight: 700 }}>Status:</strong> <span style={{ fontWeight: 700 }}>{client.status}</span></p>
            <p className="info-item"><FaStickyNote /><strong style={{ fontWeight: 700 }}>Notes:</strong> <span style={{ fontWeight: 700 }}>{client.notes || 'none'}</span></p>
          </div>
          <div style={{ flex: 1, minWidth: 320 }}>
            <p className="info-item"><FaBuilding /><strong style={{ fontWeight: 700 }}>Company:</strong> <span style={{ fontWeight: 700 }}>{client.company || 'none'}</span></p>
            <p className="info-item"><FaIdCard /><strong style={{ fontWeight: 700 }}>Type:</strong> <span style={{ fontWeight: 700 }}>{client.type}</span></p>
            <p className="info-item"><FaMapMarkerAlt /><strong style={{ fontWeight: 700 }}>Address:</strong> <span style={{ fontWeight: 700 }}>{client.address || '-'}</span></p>
            <p className="info-item"><FaIdCard /><strong style={{ fontWeight: 700 }}>PAN/Aadhar:</strong> <span style={{ fontWeight: 700 }}>{client.pan_or_aadhar || '-'}</span></p>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="details-section" style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', marginTop: 0 }}>
          {/* Left column */}
          <div className="detail-card" style={{ flex: 1, minWidth: 350, background: '#f9fafb', borderRadius: '0.75rem', padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ marginBottom: '2rem' }}>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem', fontWeight: 700, color: '#1f2937', marginBottom: '1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}><FaTags /> Tags</h3>
              <TagManager
                tags={tags}
                availableTags={availableTags}
                onAddTag={(tag) => tag && !tags.includes(tag) && setTags([...tags, tag])}
                onRemoveTag={(tag) => setTags(tags.filter(t => t !== tag))}
              />
            </div>
            <div className="section-box" style={{ marginBottom: '2rem' }}>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem', fontWeight: 700, color: '#1f2937', marginBottom: '1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}><FaHistory /> Consent History</h3>
              <ConsentHistory consents={client.consents || []} />
            </div>
            <div className="section-box">
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem', fontWeight: 700, color: '#1f2937', marginBottom: '1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}><FaComments /> Communication Logs</h3>
              <CommunicationLogs logs={client.communication_log || []} />
            </div>
          </div>

          {/* Right column */}
          <div className="detail-card" style={{ flex: 1, minWidth: 350, background: '#f9fafb', borderRadius: '0.75rem', padding: '1.5rem', marginBottom: '2rem' }}>
            {/* Document Vault Section */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem', fontWeight: 700, color: '#1f2937', marginBottom: '1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}><FaFolder /> Document Vault</h3>
              <DocumentVault
                documents={documents}
                setDocuments={setDocuments}
                selectedClient={client}
              />
            </div>
            <div className="section-box" style={{ marginBottom: '2rem' }}>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem', fontWeight: 700, color: '#1f2937', marginBottom: '1rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}><FaClock /> Timeline</h3>
              <TimelineView timeline={client.timeline || []} />
            </div>
            {/* Symmetrical Action Buttons Section (after Timeline) */}
            <div className="client-action-buttons-section" style={{ margin: '2rem 0 0 0', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <div
                style={{
                  display: 'flex',
                  gap: '1.2rem',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  width: '100%',
                  maxWidth: 500,
                }}
              >
                <button
                  className="action-btn book-appointment-btn"
                  style={{ flex: 1, minWidth: 120, background: '#3b82f6', color: '#fff', fontWeight: 700, fontSize: '1rem', padding: '0.6rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
                  onClick={() => alert('Book Appointment clicked!')}
                >
                  <FaCalendarPlus /> Book Appointment
                </button>
                <button
                  className="action-btn chat-btn"
                  style={{ flex: 1, minWidth: 120, background: '#f59e0b', color: '#fff', fontWeight: 700, fontSize: '1rem', padding: '0.6rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
                  onClick={() => alert('Chat clicked!')}
                >
                  <FaComments /> Chat
                </button>
                <button
                  className="action-btn send-invoice-btn"
                  style={{ flex: 1, minWidth: 120, background: '#2563eb', color: '#fff', fontWeight: 700, fontSize: '1rem', padding: '0.6rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
                  onClick={() => alert('Send Invoice clicked!')}
                >
                  <FaFileInvoice /> Send Invoice
                </button>
              </div>
              <style>{`
                @media (max-width: 600px) {
                  .client-action-buttons-section > div {
                    flex-direction: column !important;
                    gap: 0.75rem !important;
                  }
                  .client-action-buttons-section button {
                    width: 100%;
                    justify-content: center;
                  }
                }
              `}</style>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="save-btn-container fixed-bottom" style={{ position: 'static', marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <button className="save-btn" style={{ fontWeight: 700, fontSize: '1rem', padding: '0.7rem 2.5rem', borderRadius: '0.5rem' }} onClick={handleSaveChanges}>Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default ClientDetails;
