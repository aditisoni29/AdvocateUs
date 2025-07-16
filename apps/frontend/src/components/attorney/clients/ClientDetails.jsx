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
  FaClock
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
  setDocuments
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
    <div className="main-content-area">
      <div className="client-details-container">
        {/* Header */}
        <div className="header-section">
          <h2 className="page-title">Client Details</h2>
          <div className="action-buttons">
            <button className="edit-btn" onClick={onEdit}>Edit</button>
            <button className="back-btn" onClick={onBack}>Back</button>
          </div>
        </div>

        {/* Basic Info Grid */}
        <div className="client-info-grid">
          <div>
            <p className="info-item"><FaUser /><strong>Name:</strong> {client.name}</p>
            <p className="info-item"><FaEnvelope /><strong>Email:</strong> {client.email}</p>
            <p className="info-item"><FaPhone /><strong>Phone:</strong> {client.phone}</p>
            <p className={`info-item status-${client.status}`}><FaCheckCircle /><strong>Status:</strong> {client.status}</p>
            <p className="info-item"><FaStickyNote /><strong>Notes:</strong> {client.notes || 'none'}</p>
          </div>
          <div>
            <p className="info-item"><FaBuilding /><strong>Company:</strong> {client.company || 'none'}</p>
            <p className="info-item"><FaIdCard /><strong>Type:</strong> {client.type}</p>
            <p className="info-item"><FaMapMarkerAlt /><strong>Address:</strong> {client.address || '-'}</p>
            <p className="info-item"><FaIdCard /><strong>PAN/Aadhar:</strong> {client.pan_or_aadhar || '-'}</p>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="details-section">
          {/* Left column */}
          <div className="detail-card">
            <h3 className="section-title"><FaTags /> Tags</h3>
            <TagManager
              tags={tags}
              availableTags={availableTags}
              onAddTag={(tag) => tag && !tags.includes(tag) && setTags([...tags, tag])}
              onRemoveTag={(tag) => setTags(tags.filter(t => t !== tag))}
            />

            <div className="section-box">
              <h3 className="section-title"><FaHistory /> Consent History</h3>
              <ConsentHistory consents={client.consents || []} />
            </div>

            <div className="section-box">
              <h3 className="section-title"><FaComments /> Communication Logs</h3>
              <CommunicationLogs logs={client.communication_log || []} />
            </div>
          </div>

          {/* Right column */}
          <div className="detail-card">
            <h3 className="section-title"><FaFolder /> Document Vault</h3>
            <DocumentVault
              documents={documents}
              setDocuments={setDocuments}
              selectedClient={client}
            />

            <div className="section-box">
              <h3 className="section-title"><FaClock /> Timeline</h3>
              <TimelineView timeline={client.timeline || []} />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="save-btn-container fixed-bottom">
          <button className="save-btn" onClick={handleSaveChanges}>Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default ClientDetails;
