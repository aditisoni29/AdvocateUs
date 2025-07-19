import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/legal/clientManagementApi';
import ClientDetails from '../../components/attorney/clients/ClientDetails';
import ClientForm from '../../components/attorney/clients/ClientForm';
import ClientList from '../../components/attorney/clients/ClientList';
import '../../styles/pages/clientmanagement.css';

const ClientManagement = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentView, setCurrentView] = useState('list');
  const [selectedClient, setSelectedClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', company: '',
    status: 'active', type: 'individual',
    address: '', pan_or_aadhar: '', notes: ''
  });
  const [tags, setTags] = useState([]);
  const [availableTags] = useState(["VIP", "Corporate", "Litigation", "New"]);
  const [documents, setDocuments] = useState([]);
  const [highlightedClientId, setHighlightedClientId] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get();
        const list = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data.clients)
            ? response.data.clients
            : [];
        setClients(list);
        setFilteredClients(list);
      } catch (err) {
        setError('Failed to load clients. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredClients(clients);
      return;
    }
    const lower = searchTerm.toLowerCase();
    setFilteredClients(
      clients.filter(c =>
        c.name?.toLowerCase().includes(lower) ||
        c.email?.toLowerCase().includes(lower) ||
        c.company?.toLowerCase().includes(lower)
      )
    );
  }, [searchTerm, clients]);

  const resetForm = () => {
    setFormData({
      name: '', email: '', phone: '', company: '',
      status: 'active', type: 'individual',
      address: '', pan_or_aadhar: '', notes: ''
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const rawPayload = { ...formData, tags, documents };
    const payload = Object.fromEntries(
      Object.entries(rawPayload).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    );
    try {
      if (currentView === 'create') {
        await api.create(payload);
      } else {
        await api.update(selectedClient._id, payload);
      }
      const refreshed = await api.get();
      const list = Array.isArray(refreshed.data)
        ? refreshed.data
        : Array.isArray(refreshed.data.clients)
          ? refreshed.data.clients
          : [];
      setClients(list);
      setFilteredClients(list);
      resetForm();
      setCurrentView('list');
    } catch (err) {
      let msg = 'Failed to save client.';
      if (err.response?.data?.error) msg = err.response.data.error;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this client?')) return;
    setLoading(true);
    try {
      await api.remove(id);
      const refreshed = await api.get();
      const list = Array.isArray(refreshed.data)
        ? refreshed.data
        : Array.isArray(refreshed.data.clients)
          ? refreshed.data.clients
          : [];
      setClients(list);
      setFilteredClients(list);
    } catch (err) {
      setError('Failed to delete client.');
    } finally {
      setLoading(false);
    }
  };

  const refreshClients = async () => {
  const refreshed = await api.get();
  const list = Array.isArray(refreshed.data)
    ? refreshed.data
    : Array.isArray(refreshed.data.clients)
      ? refreshed.data.clients
      : [];
  setClients(list);
  setFilteredClients(list);
};


  const handleViewClient = (client) => {
    setSelectedClient(client);
    setTags(client.tags || []);
    setDocuments(client.documents || []);
    setCurrentView('view');
    setHighlightedClientId(client._id); // highlight on view
  };

  const renderClientList = () => (
    <div className="main-content-area">
      <div className="list-header">
        <h1 className="page-title">Client Management</h1>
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
          placeholder="Search by name, email or company..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <ClientList
        clients={filteredClients}
        loading={loading}
        error={error}
        onView={handleViewClient}
        onEdit={prepareEditForm}
        onDelete={handleDelete}
        highlightedClientId={highlightedClientId}
      />
    </div>
  );

  return (
    <div className="client-management-container">
      {error && (
        <div
          className="error-banner"
          style={{
            color: '#b91c1c',
            background: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '0.5rem',
            padding: '1rem 2rem',
            marginBottom: '1.5rem',
            fontWeight: 600,
            textAlign: 'center',
            maxWidth: '600px',
            alignSelf: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
          }}
        >
          {error}
        </div>
      )}

      {currentView === 'list' && renderClientList()}

      {['create', 'edit'].includes(currentView) && (
        <ClientForm
          formData={formData}
          onChange={handleInputChange}
          onSubmit={handleSubmit}
          onCancel={() => setCurrentView('list')}
          loading={loading}
          error={error}
          isEdit={currentView === 'edit'}
          tags={tags}
          setTags={setTags}
          documents={documents}
          setDocuments={setDocuments}
          availableTags={availableTags}
        />
      )}
{currentView === 'view' && selectedClient && (
  <ClientDetails
    client={selectedClient}
    onBack={() => setCurrentView('list')}
    onEdit={() => prepareEditForm(selectedClient)}
    tags={tags}
    setTags={setTags}
    documents={documents}
    setDocuments={setDocuments}
    availableTags={availableTags}
    refreshClients={refreshClients} // ✅ here
  />
)}


      {currentView === 'view' && selectedClient && (
        <ClientDetails
          client={selectedClient}
          onBack={() => setCurrentView('list')}
          onEdit={() => prepareEditForm(selectedClient)}
          tags={tags}
          setTags={setTags}
          documents={documents}
          setDocuments={setDocuments}
          availableTags={availableTags}
          isHighlighted={selectedClient._id === highlightedClientId}
          onAddPayment={() => navigate('/payment')}
        />
      )}
    </div>
  );
};

export default ClientManagement;
