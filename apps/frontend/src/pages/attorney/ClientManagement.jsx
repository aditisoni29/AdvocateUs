import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/legal/clientManagementApi';
import ClientList from '../../components/attorney/clients/ClientList';
import ClientForm from '../../components/attorney/clients/ClientForm';
import ClientDetails from '../../components/attorney/clients/ClientDetails';
import '../../styles/pages/clientmanagement.css';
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
    const [availableTags] = useState(["VIP", "Corporate", "Litigation", "New"]); // This state isn't used for displaying available tags, only for adding them
    const [consents] = useState([]); // Placeholder, typically fetched or managed
    const [logs] = useState([]); // Placeholder, typically fetched or managed
    const [documents, setDocuments] = useState([]); // Placeholder, typically fetched or managed
    const [timeline] = useState([]); // Placeholder, typically fetched or managed

    const currentUser = {
        id: '64fcb6e8a0d12f1c9e6e7123',
        name: 'John Doe',
        role: 'admin'
    };

    const fetchClients = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
            const mockClients = [
                { _id: '1', name: 'Client A', email: 'clienta@example.com', company: 'Company X', status: 'active', type: 'individual', address: 'Address 1', pan_or_aadhar: 'PAN123', notes: 'Some notes', tags: ["VIP"] },
                { _id: '2', name: 'Client B', email: 'clientb@example.com', company: 'Company Y', status: 'inactive', type: 'corporate', address: 'Address 2', pan_or_aadhar: 'AADHAR456', notes: 'More notes', tags: ["Corporate", "New"] },
                { _id: '3', name: 'Client C', email: 'clientc@example.com', company: 'Company Z', status: 'active', type: 'individual', address: 'Address 3', pan_or_aadhar: 'PAN789', notes: 'Some notes', tags: ["Litigation"] },
            ];
            setClients(mockClients);
            setFilteredClients(mockClients);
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

            await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay

            if (currentView === 'create') {
                console.log('Creating client:', clientData);
                setClients([...clients, { ...clientData, _id: `new_${Date.now()}` }]); // Simulate creation
            } else if (currentView === 'edit') {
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
            await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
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
        <div className="client-list-section">
            <div className="list-header">
                <h2 className="list-title">Client Management</h2>
                <button
                    onClick={() => {
                        resetForm();
                        setCurrentView('create');
                    }}
                    className="add-client-button"
                >
                    Add New Client
                </button>
            </div>
            <div className="search-container">
                <input
                    type="text"
                    placeholder="Search clients by name, email, or company..."
                    className="search-input"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="table-responsive">
                <table className="client-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Company</th>
                            <th>Status</th>
                            <th>Type</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredClients.length > 0 ? (
                            filteredClients.map(client => (
                                <tr key={client._id}>
                                    <td>{client.name}</td>
                                    <td>{client.email}</td>
                                    <td>{client.company}</td>
                                    <td>{client.status}</td>
                                    <td>{client.type}</td>
                                    <td className="table-actions">
                                        <button
                                            onClick={() => handleViewClient(client)}
                                            className="action-button view-button"
                                        >
                                            View
                                        </button>
                                        <button
                                            onClick={() => prepareEditForm(client)}
                                            className="action-button edit-button"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(client._id)}
                                            className="action-button delete-button"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="no-clients-message">No clients found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderClientForm = () => (
        <div className="client-form-section">
            <h3 className="form-title">{currentView === 'create' ? 'Add New Client' : 'Edit Client'}</h3>
            <form onSubmit={handleSubmit} className="client-form">
                <div className="form-group">
                    <label htmlFor="name">Name</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="phone">Phone</label>
                    <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="company">Company</label>
                    <input
                        type="text"
                        id="company"
                        name="company"
                        value={formData.company}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="status">Status</label>
                    <select
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                    >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
                <div className="form-group">
                    <label htmlFor="type">Type</label>
                    <select
                        id="type"
                        name="type"
                        value={formData.type}
                        onChange={handleInputChange}
                    >
                        <option value="individual">Individual</option>
                        <option value="corporate">Corporate</option>
                    </select>
                </div>
                <div className="form-group full-width">
                    <label htmlFor="address">Address</label>
                    <textarea
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        rows="3"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="pan_or_aadhar">PAN/Aadhar</label>
                    <input
                        type="text"
                        id="pan_or_aadhar"
                        name="pan_or_aadhar"
                        value={formData.pan_or_aadhar}
                        onChange={handleInputChange}
                    />
                </div>
                <div className="form-group full-width">
                    <label htmlFor="notes">Notes</label>
                    <textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        rows="3"
                    />
                </div>
                <div className="form-actions full-width">
                    <button
                        type="button"
                        onClick={() => setCurrentView('list')}
                        className="cancel-button"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="submit-button"
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : (currentView === 'create' ? 'Add Client' : 'Save Changes')}
                    </button>
                </div>
            </form>
        </div>
    );

    const renderClientDetails = () => (
        selectedClient && (
            <div className="client-details-section">
                <h3 className="details-title">Client Details</h3>
                <div className="details-grid">
                    <div>
                        <p><strong>Name:</strong> {selectedClient.name}</p>
                        <p><strong>Email:</strong> {selectedClient.email}</p>
                        <p><strong>Phone:</strong> {selectedClient.phone || 'N/A'}</p>
                        <p><strong>Company:</strong> {selectedClient.company || 'N/A'}</p>
                        <p><strong>Status:</strong> {selectedClient.status}</p>
                        <p><strong>Type:</strong> {selectedClient.type}</p>
                    </div>
                    <div>
                        <p><strong>Address:</strong> {selectedClient.address || 'N/A'}</p>
                        <p><strong>PAN/Aadhar:</strong> {selectedClient.pan_or_aadhar || 'N/A'}</p>
                        <p><strong>Notes:</strong> {selectedClient.notes || 'N/A'}</p>
                    </div>
                </div>

                <h3 className="details-subtitle">Tags</h3>
                <div className="tags-container">
                    {tags.length > 0 ? (
                        tags.map((tag, index) => (
                            <span key={index} className="tag-item">
                                {tag}
                                <button
                                    onClick={() => handleRemoveTag(tag)}
                                    className="tag-remove-button"
                                    aria-label={`Remove tag ${tag}`}
                                >
                                    &times;
                                </button>
                            </span>
                        ))
                    ) : (
                        <p className="no-items-message">No tags associated with this client.</p>
                    )}
                    <input
                        type="text"
                        placeholder="Add new tag"
                        className="tag-input"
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

                <h3 className="details-subtitle">Documents</h3>
                <div className="documents-container">
                    {documents.length > 0 ? (
                        documents.map((doc, index) => (
                            <div key={index} className="document-item">
                                <span>{doc.name}</span>
                                <button
                                    onClick={() => {
                                        console.log('Deleting document:', doc);
                                        // In a real app, you'd handle document deletion here
                                    }}
                                    className="document-delete-button"
                                >
                                    Delete
                                </button>
                            </div>
                        ))
                    ) : (
                        <p className="no-items-message full-width">No documents uploaded for this client.</p>
                    )}
                    <button
                        onClick={() => {
                            console.log('Uploading document...');
                            // Simulate adding a document
                            setDocuments([...documents, { name: `New Document ${documents.length + 1}` }]);
                        }}
                        className="add-document-button full-width"
                    >
                        Add Document
                    </button>
                </div>

                <h3 className="details-subtitle">Consent History</h3>
                <div className="table-responsive">
                    <table className="details-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Type</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {consents.length > 0 ? (
                                consents.map((consent, index) => (
                                    <tr key={index}>
                                        <td>{consent.date}</td>
                                        <td>{consent.type}</td>
                                        <td>{consent.details}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="no-items-message">No consent history found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <h3 className="details-subtitle">Communication Logs</h3>
                <div className="table-responsive">
                    <table className="details-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Type</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.length > 0 ? (
                                logs.map((log, index) => (
                                    <tr key={index}>
                                        <td>{log.date}</td>
                                        <td>{log.type}</td>
                                        <td>{log.details}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="no-items-message">No communication logs found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="details-actions">
                    <button
                        onClick={() => setCurrentView('list')}
                        className="back-button"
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
        <div className="client-management-app-container">
            {loading && (
                <div className="loading-overlay">
                    <div className="spinner"></div>
                </div>
            )}

            <div className="main-content-area">
                {error && (
                    <div className="error-message">
                        <strong>Error!</strong> {error}
                    </div>
                )}

                {renderView()}
            </div>
        </div>
    );
};

export default ClientManagement;