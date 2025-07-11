// --- src/pages/ClientManagement.js ---
import React, { useState, useEffect, useCallback } from 'react';
// import api from '../api/clientManagementApi';
// import ClientList from '../components/clients/ClientList';
// import ClientForm from '../components/clients/ClientForm';
// import ClientDetails from '../components/clients/ClientDetails';
// Removed these imports as they are now handled within ClientDetails
// import TagManager from '../components/clients/TagManager';
// import ConsentHistory from '../components/clients/ConsentHistory';
// import CommunicationLogs from '../components/clients/CommunicationLogs';
// import DocumentVault from '../components/clients/DocumentVault';
// import TimelineView from '../components/clients/TimelineView';

const ClientManagement = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentView, setCurrentView] = useState('list');
  const [selectedClient, setSelectedClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'active',
    type: 'individual',
    address: '',
    pan_or_aadhar: '',
    notes: ''
  });
  const [tags, setTags] = useState([]);
  const [availableTags] = useState(["VIP", "Corporate", "Litigation", "New"]);
  const [consents] = useState([]);
  const [logs] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [timeline] = useState([]);

  const currentUser = {
    id: '64fcb6e8a0d12f1c9e6e7123',
    name: 'John Doe',
    role: 'admin'
  };

  const fetchClients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // const response = await api.get('');
      // setClients(response.data);
      // setFilteredClients(response.data);
      // Placeholder for actual API call
      setClients([
        { _id: '1', name: 'Client A', email: 'clienta@example.com', company: 'Company X', status: 'active', type: 'individual', address: 'Address 1', pan_or_aadhar: 'PAN123', notes: 'Some notes' },
        { _id: '2', name: 'Client B', email: 'clientb@example.com', company: 'Company Y', status: 'inactive', type: 'corporate', address: 'Address 2', pan_or_aadhar: 'AADHAR456', notes: 'More notes' },
        { _id: '3', name: 'Client C', email: 'clientc@example.com', company: 'Company Z', status: 'active', type: 'individual', address: 'Address 3', pan_or_aadhar: 'PAN789', notes: 'Some notes' },
      ]);
      setFilteredClients(clients);
    } catch (error) {
      setError('Failed to load clients. Please try again later.');
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredClients(clients);
      return;
    }
    const filtered = clients.filter(client =>
      client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.company?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredClients(filtered);
  }, [searchTerm, clients]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      status: 'active',
      type: 'individual',
      address: '',
      pan_or_aadhar: '',
      notes: ''
    });
    setTags([]);
    setDocuments([]);
  };

  const prepareEditForm = (client) => {
    setFormData({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      company: client.company || '',
      status: client.status || 'active',
      type: client.type || 'individual',
      address: client.address || '',
      pan_or_aadhar: client.pan_or_aadhar || '',
      notes: client.notes || ''
    });
    setTags(client.tags || []);
    setDocuments(client.documents || []);
    setSelectedClient(client);
    setCurrentView('edit');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const clientData = {
        ...formData,
        tags,
        documents,
        created_by: currentUser.id,
        associated_lawyers: [currentUser.id],
        case_summary: [],
        communication_log: []
      };

      let response;
      if (currentView === 'create') {
        // response = await api.create(clientData);
        // setClients([...clients, response.data]);
        console.log('Creating client:', clientData);
        setClients([...clients, { ...clientData, _id: 'temp_id' }]); // Simulate creation
      } else if (currentView === 'edit') {
        // response = await api.update(selectedClient._id, clientData);
        // setClients(clients.map(client =>
        //   client._id === selectedClient._id ? response.data : client
        // ));
        console.log('Updating client:', clientData);
        setClients(clients.map(client =>
          client._id === selectedClient._id ? { ...client, ...clientData } : client
        ));
      }
      setCurrentView('list');
      resetForm();
    } catch (error) {
      setError('Failed to save client. Please try again.');
      console.error('Error saving client:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (clientId) => {
    if (!window.confirm('Are you sure you want to delete this client?')) return;
    try {
      setLoading(true);
      // await api.delete(clientId);
      // setClients(clients.filter(client => client._id !== clientId));
      console.log('Deleting client with ID:', clientId);
      setClients(clients.filter(client => client._id !== clientId));
    } catch (error) {
      setError('Failed to delete client. Please try again.');
      console.error('Error deleting client:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewClient = (client) => {
    setSelectedClient(client);
    setDocuments(client.documents || []);
    setTags(client.tags || []);
    setCurrentView('view');
  };

  const handleAddTag = (tag) => {
    if (tag && !tags.includes(tag)) setTags([...tags, tag]);
  };

  const handleRemoveTag = (tag) => {
    setTags(tags.filter(t => t !== tag));
  };

  const renderClientList = () => (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Client Management</h2>
        <button
          onClick={() => {
            resetForm();
            setCurrentView('create');
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Add New Client
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Name</th>
              <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Email</th>
              <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Company</th>
              <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Status</th>
              <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Type</th>
              <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map(client => (
              <tr key={client._id} className="hover:bg-gray-100">
                <td className="py-2 px-4 border-b text-sm text-gray-800">{client.name}</td>
                <td className="py-2 px-4 border-b text-sm text-gray-800">{client.email}</td>
                <td className="py-2 px-4 border-b text-sm text-gray-800">{client.company}</td>
                <td className="py-2 px-4 border-b text-sm text-gray-800">{client.status}</td>
                <td className="py-2 px-4 border-b text-sm text-gray-800">{client.type}</td>
                <td className="py-2 px-4 border-b text-sm text-gray-800">
                  <button
                    onClick={() => handleViewClient(client)}
                    className="text-blue-600 hover:underline mr-2"
                  >
                    View
                  </button>
                  <button
                    onClick={() => prepareEditForm(client)}
                    className="text-green-600 hover:underline mr-2"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(client._id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderClientForm = () => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4">{currentView === 'create' ? 'Add New Client' : 'Edit Client'}</h3>
      <form onSubmit={handleSubmit} className="grid gap-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          />
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          />
        </div>
        <div>
          <label htmlFor="company" className="block text-sm font-medium text-gray-700">Company</label>
          <input
            type="text"
            id="company"
            name="company"
            value={formData.company}
            onChange={handleInputChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          />
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleInputChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700">Type</label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleInputChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          >
            <option value="individual">Individual</option>
            <option value="corporate">Corporate</option>
          </select>
        </div>
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700">Address</label>
          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          />
        </div>
        <div>
          <label htmlFor="pan_or_aadhar" className="block text-sm font-medium text-gray-700">PAN/Aadhar</label>
          <input
            type="text"
            id="pan_or_aadhar"
            name="pan_or_aadhar"
            value={formData.pan_or_aadhar}
            onChange={handleInputChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          />
        </div>
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notes</label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          />
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setCurrentView('list')}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {loading ? 'Saving...' : (currentView === 'create' ? 'Add Client' : 'Save Changes')}
          </button>
        </div>
      </form>
    </div>
  );

  const renderClientDetails = () => (
    selectedClient && (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">Client Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <p><span className="font-semibold text-gray-700">Name:</span> {selectedClient.name}</p>
            <p><span className="font-semibold text-gray-700">Email:</span> {selectedClient.email}</p>
            <p><span className="font-semibold text-gray-700">Phone:</span> {selectedClient.phone}</p>
            <p><span className="font-semibold text-gray-700">Company:</span> {selectedClient.company}</p>
            <p><span className="font-semibold text-gray-700">Status:</span> {selectedClient.status}</p>
            <p><span className="font-semibold text-gray-700">Type:</span> {selectedClient.type}</p>
          </div>
          <div>
            <p><span className="font-semibold text-gray-700">Address:</span> {selectedClient.address}</p>
            <p><span className="font-semibold text-gray-700">PAN/Aadhar:</span> {selectedClient.pan_or_aadhar}</p>
            <p><span className="font-semibold text-gray-700">Notes:</span> {selectedClient.notes}</p>
          </div>
        </div>

        <h3 className="text-lg font-bold mb-4 mt-6">Tags</h3>
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {tags.map((tag, index) => (
            <span key={index} className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
              {tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="ml-1 text-blue-800 hover:text-blue-900"
              >
                &times;
              </button>
            </span>
          ))}
          <input
            type="text"
            placeholder="Add new tag"
            className="flex-grow border border-gray-300 rounded-md shadow-sm p-2"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const newTag = e.target.value.trim();
                if (newTag && !tags.includes(newTag)) {
                  handleAddTag(newTag);
                  e.target.value = '';
                }
              }
            }}
          />
        </div>

        <h3 className="text-lg font-bold mb-4 mt-6">Documents</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {documents.map((doc, index) => (
            <div key={index} className="bg-gray-100 p-3 rounded-md flex items-center justify-between">
              <span>{doc.name}</span>
              <button
                onClick={() => {
                  // In a real app, you'd handle document deletion here
                  console.log('Deleting document:', doc);
                }}
                className="text-red-600 hover:underline text-sm"
              >
                Delete
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              // In a real app, you'd handle document upload here
              console.log('Uploading document...');
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            Add Document
          </button>
        </div>

        <h3 className="text-lg font-bold mb-4 mt-6">Consent History</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Date</th>
                <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Type</th>
                <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Details</th>
              </tr>
            </thead>
            <tbody>
              {consents.map((consent, index) => (
                <tr key={index} className="hover:bg-gray-100">
                  <td className="py-2 px-4 border-b text-sm text-gray-800">{consent.date}</td>
                  <td className="py-2 px-4 border-b text-sm text-gray-800">{consent.type}</td>
                  <td className="py-2 px-4 border-b text-sm text-gray-800">{consent.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="text-lg font-bold mb-4 mt-6">Communication Logs</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Date</th>
                <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Type</th>
                <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, index) => (
                <tr key={index} className="hover:bg-gray-100">
                  <td className="py-2 px-4 border-b text-sm text-gray-800">{log.date}</td>
                  <td className="py-2 px-4 border-b text-sm text-gray-800">{log.type}</td>
                  <td className="py-2 px-4 border-b text-sm text-gray-800">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={() => setCurrentView('list')}
            className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400"
          >
            Back to List
          </button>
        </div>
      </div>
    )
  );

  const renderView = () => {
    switch (currentView) {
      case 'create':
      case 'edit':
        return renderClientForm();
      case 'view':
        return renderClientDetails();
      default:
        return renderClientList();
    }
  };

    return (
    <div className="client-management-container">
      <style jsx>{`
        .client-management-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1rem;
        }
        
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }
        
        .page-title {
          font-size: 1.875rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0;
        }
        
        .add-client-btn {
          background-color: #3b82f6;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          border: none;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        
        .add-client-btn:hover {
          background-color: #2563eb;
          transform: translateY(-1px);
        }
        
        .search-container {
          margin-bottom: 1.5rem;
          width: 100%;
        }
        
        .search-input {
          width: 100%;
          padding: 0.5rem 1rem;
          border: 1px solid #d1d5db;
          border-radius: 0.375rem;
          font-size: 1rem;
        }
        
        .search-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .view-container {
          background: white;
          border-radius: 0.5rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          padding: 1.5rem;
        }
        
        @media (max-width: 640px) {
          .page-header {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .add-client-btn {
            width: 100%;
          }
        }
        
        /* Loading and error states */
        .loading-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(255, 255, 255, 0.8);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }
        
        .spinner {
          border: 4px solid rgba(0, 0, 0, 0.1);
          border-radius: 50%;
          border-top: 4px solid #3b82f6;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .error-banner {
          background-color: #fef2f2;
          color: #dc2626;
          padding: 1rem;
          border-radius: 0.375rem;
          margin-bottom: 1.5rem;
          border-left: 4px solid #dc2626;
        }
      `}</style>

      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}

      <div className="view-container">
        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        {currentView === 'list' && (
          <div>
            <div className="page-header">
              <h1 className="page-title">Client Management</h1>
              <button
                onClick={() => {
                  resetForm();
                  setCurrentView('create');
                }}
                className="add-client-btn"
              >
                Add New Client
              </button>
            </div>
            
            <div className="search-container">
              <input
                type="text"
                placeholder="Search clients by name, email or company..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border border-gray-200">
                <thead>
                  <tr>
                    <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Name</th>
                    <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Email</th>
                    <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Company</th>
                    <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Status</th>
                    <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Type</th>
                    <th className="py-2 px-4 border-b text-left text-sm font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClients.map(client => (
                    <tr key={client._id} className="hover:bg-gray-100">
                      <td className="py-2 px-4 border-b text-sm text-gray-800">{client.name}</td>
                      <td className="py-2 px-4 border-b text-sm text-gray-800">{client.email}</td>
                      <td className="py-2 px-4 border-b text-sm text-gray-800">{client.company}</td>
                      <td className="py-2 px-4 border-b text-sm text-gray-800">{client.status}</td>
                      <td className="py-2 px-4 border-b text-sm text-gray-800">{client.type}</td>
                      <td className="py-2 px-4 border-b text-sm text-gray-800">
                        <button
                          onClick={() => handleViewClient(client)}
                          className="text-blue-600 hover:underline mr-2"
                        >
                          View
                        </button>
                        <button
                          onClick={() => prepareEditForm(client)}
                          className="text-green-600 hover:underline mr-2"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(client._id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {['create', 'edit'].includes(currentView) && renderClientForm()}
        {currentView === 'view' && renderClientDetails()}
      </div>
    </div>
  );
};


export default ClientManagement;