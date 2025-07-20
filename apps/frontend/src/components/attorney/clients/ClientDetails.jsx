import {
  FaBuilding, FaCalendarPlus, FaCheckCircle, FaClock, FaComments, FaEnvelope,
  FaFileInvoice, FaFolder, FaHistory, FaIdCard, FaMapMarkerAlt, FaPhone,
  FaStickyNote, FaTags, FaUser
} from 'react-icons/fa';

import api from '../../../services/legal/axios';

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../../styles/pages/clientmanagement.css';
import RcsChatRoom from '../shared/RcsChatRoom';
import CommunicationLogs from './CommunicationLogs';
import ConsentHistory from './ConsentHistory';
import DocumentVault from './DocumentVault';
import TagManager from './TagManager';
import TimelineView from './TimelineView';

const ClientDetails = ({
  client,
  onEdit,
  onBack,
  tags,
  setTags,
  availableTags,
  documents,
  setDocuments,
  refreshClients
}) => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [clientUserId, setClientUserId] = useState(null);

  useEffect(() => {
    if (client) {
      console.log('ATTORNEY: Viewing client', client._id, client.name, client.email, 'userId:', client.userId);
    }
  }, [client]);

  // Function to find client's User ID by email
  const findClientUserId = async (clientEmail) => {
    try {
      console.log('🔍 Finding User ID for client email:', clientEmail);
      const response = await api.get(`/users?email=${clientEmail}&role=client`);
      
      if (response.data && response.data.length > 0) {
        const user = response.data[0];
        console.log('✅ Found client user:', user._id, user.email, user.role);
        return user._id;
      } else {
        console.log('❌ No client user found for email:', clientEmail);
        return null;
      }
    } catch (error) {
      console.error('❌ Error finding client user:', error);
      return null;
    }
  };

  // Handle chat button click
  const handleChatClick = async () => {
    if (!client.email) {
      alert('Client email not available');
      return;
    }

    // First, check if client already has userId field set
    if (client.userId && client.userId._id) {
      console.log('✅ Using existing userId from client:', client.userId._id);
      setClientUserId(client.userId._id);
      setIsChatOpen(true);
      return;
    }

    // Fallback: Find the client's User ID by email
    console.log('🔍 Client has no userId, looking up by email...');
    const userId = await findClientUserId(client.email);
    if (userId) {
      console.log('Opening chat with client (userId):', userId, 'client._id:', client._id);
      setClientUserId(userId);
      setIsChatOpen(true);
    } else {
      alert('Could not find client user account. Please ensure the client has registered.');
    }
  };

  if (!client) return null;

 const handleSaveChanges = async () => {
  setSaving(true);
  try {
    const res = await api.put(`/clients/${client._id}`, {
      tags,
      documents
    });

    alert('Changes saved successfully!');
    if (typeof refreshClients === 'function') {
  await refreshClients();
}

    navigate('/attorney/clients');

  } catch (error) {
    console.error('Save failed:', error.response?.data || error.message);
    alert(`Failed to save changes: ${error.response?.data?.message || 'Unknown error'}`);
  } finally {
    setSaving(false);
  }
};

  return (
    <div className="main-content-area">
      <div className="client-details-container">
        <div className="header-section">
          <h2 className="page-title">Client Details</h2>
          <div className="action-buttons">
            <button className="edit-btn" onClick={onEdit}>Edit</button>
            <button className="back-btn" onClick={onBack}>Back</button>
          </div>
        </div>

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

        <div className="details-section">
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

            <div className="client-action-buttons">
              <button className="action-btn book-appointment-btn" onClick={() => alert('Book Appointment clicked!')}>
                <FaCalendarPlus /> Book Appointment
              </button>
              <button className="action-btn chat-btn" onClick={handleChatClick}>
                <FaComments /> Chat
              </button>
              <button className="action-btn send-invoice-btn" onClick={() => alert('Send Invoice clicked!')}>
                <FaFileInvoice /> Send Invoice
              </button>
            </div>
          </div>
        </div>

        {isChatOpen && clientUserId && (
          <div className="chat-modal-overlay">
            <div className="chat-modal-content">
              <button onClick={() => setIsChatOpen(false)} style={{ float: 'right', margin: 8 }}>Close</button>
              <RcsChatRoom participantId={clientUserId} onClose={() => setIsChatOpen(false)} />
            </div>
          </div>
        )}

        <div className="save-btn-container fixed-bottom">
          <button className="save-btn" onClick={handleSaveChanges} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientDetails;
