import React from 'react';
import TagManager from './TagManager';
import ConsentHistory from './ConsentHistory';
import CommunicationLogs from './CommunicationLogs';
import DocumentVault from './DocumentVault';
import TimelineView from './TimelineView';
import { FaUser, FaEnvelope, FaPhone, FaBuilding, FaStickyNote, FaIdCard, FaMapMarkerAlt, FaCheckCircle, FaClock, FaPauseCircle, FaTags, FaFileAlt, FaHistory, FaComments, FaArrowLeft, FaEdit } from 'react-icons/fa';

const ClientDetails = ({ client, onEdit, onBack, tags, setTags, availableTags, documents, setDocuments }) => {
  if (!client) return null;

  const handleSaveChanges = async () => {
    try {
      const res = await fetch(`${process.env.REACT_APP_API_BASE_URL}/clients/${client._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags, documents })
      });

      if (!res.ok) throw new Error('Failed to save changes');
      alert('Changes saved successfully.');
    } catch (error) {
      console.error(error);
      alert('Failed to save changes to backend.');
    }
  };

  const statusBadge = (
    <span className={`badge status-${client.status}`}>{client.status}</span>
  );

  return (
    <div className="card w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-center md:text-left text-gray-800 flex items-center gap-2">
          <FaUser className="icon" /> Client Details
        </h2>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button onClick={onEdit} className="btn btn-secondary flex items-center gap-2" title="Edit client">
            <FaEdit /> Edit
          </button>
          <button onClick={onBack} className="btn btn-secondary flex items-center gap-2" title="Back to list">
            <FaArrowLeft /> Back
          </button>
        </div>
      </div>

      {/* Info Grid */}
      <div className="card-grid mb-6">
        <div className="space-y-3">
          <p><FaUser className="icon mr-2" /><span className="font-medium text-gray-600">Name:</span> {client.name}</p>
          <p><FaEnvelope className="icon mr-2" /><span className="font-medium text-gray-600">Email:</span> {client.email}</p>
          <p><FaPhone className="icon mr-2" /><span className="font-medium text-gray-600">Phone:</span> {client.phone}</p>
          <p><FaCheckCircle className="icon mr-2" /><span className="font-medium text-gray-600">Status:</span> {statusBadge}</p>
          <p><FaStickyNote className="icon mr-2" /><span className="font-medium text-gray-600">Notes:</span> {client.notes}</p>
        </div>
        <div className="space-y-3">
          <p><FaBuilding className="icon mr-2" /><span className="font-medium text-gray-600">Company:</span> {client.company}</p>
          <p><FaClock className="icon mr-2" /><span className="font-medium text-gray-600">Type:</span> {client.type}</p>
          <p><FaMapMarkerAlt className="icon mr-2" /><span className="font-medium text-gray-600">Address:</span> {client.address}</p>
          <p><FaIdCard className="icon mr-2" /><span className="font-medium text-gray-600">PAN/Aadhar:</span> {client.pan_or_aadhar}</p>
        </div>
      </div>

      <div className="section-divider" />

      {/* Sections */}
      <div className="card-grid">
        {/* Left Side */}
        <div className="bg-gray-50 p-6 rounded-2xl shadow-inner">
          <div className="section-header"><FaTags className="icon" /> Tags</div>
          <TagManager
            tags={tags}
            availableTags={availableTags}
            onAddTag={(tag) => { if (tag && !tags.includes(tag)) setTags([...tags, tag]); }}
            onRemoveTag={(tag) => setTags(tags.filter(t => t !== tag))}
          />
          <div className="section-header"><FaHistory className="icon" /> Consent History</div>
          <ConsentHistory consents={client.consents || []} />
          <div className="section-header"><FaComments className="icon" /> Communication Logs</div>
          <CommunicationLogs logs={client.communication_log || []} />
        </div>

        {/* Right Side */}
        <div className="bg-gray-50 p-6 rounded-2xl shadow-inner">
          <div className="section-header"><FaFileAlt className="icon" /> Documents</div>
          <DocumentVault
            documents={documents}
            setDocuments={setDocuments}
            selectedClient={client}
          />
          <div className="section-header"><FaClock className="icon" /> Timeline</div>
          <TimelineView timeline={client.timeline || []} />
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-10 flex justify-center">
        <button
          onClick={handleSaveChanges}
          className="btn btn-primary px-6 py-3 rounded-full shadow-lg flex items-center gap-2"
        >
          <FaCheckCircle /> Save Changes
        </button>
      </div>
    </div>
  );
};

export default ClientDetails;