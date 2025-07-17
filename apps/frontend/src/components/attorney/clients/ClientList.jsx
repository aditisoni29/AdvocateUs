import React from 'react';
import '../../../styles/pages/clientmanagement.css'; // Ensure styles are loaded

const ClientList = ({ clients, loading, error, onView, onEdit, onDelete, highlightedClientId }) => {
  const safeClients = Array.isArray(clients) ? clients : [];

  if (loading) return <p className="loading-message">Loading clients...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="table-responsive" style={{ maxWidth: '1600px', margin: '0 auto', width: '100%' }}>
      {safeClients.length === 0 ? (
        <div className="no-clients-message">No clients found.</div>
      ) : (
        <table className="client-table" style={{ width: '100%', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              <th style={{ width: '13%' }}>Name</th>
              <th style={{ width: '17%' }}>Email</th>
              <th style={{ width: '13%' }}>Company</th>
              <th style={{ width: '10%' }}>Status</th>
              <th style={{ width: '10%' }}>Type</th>
              <th style={{ width: '22%' }}>Tags</th>
              <th style={{ width: '15%' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {safeClients.map((client) => (
              <tr
                key={client._id}
                style={
                  highlightedClientId === client._id
                    ? { background: '#e0f2fe' }
                    : {}
                }
              >
                <td style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{client.name}</td>
                <td style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{client.email}</td>
                <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{client.company || '-'}</td>
                <td>
                  <span className={`status-${client.status}`} style={{ fontWeight: 700 }}>
                    {client.status}
                  </span>
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>{client.type?.charAt(0).toUpperCase() + client.type?.slice(1)}</td>
                <td style={{ padding: '0.5rem 0.5rem', maxWidth: 300 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {Array.isArray(client.tags) && client.tags.length > 0 ? (
                      client.tags.map((tag, idx) => (
                        <span key={idx} className="tag-chip" style={{ fontWeight: 600 }}>{tag}</span>
                      ))
                    ) : (
                      <em>None</em>
                    )}
                  </div>
                </td>
                <td>
                  <div className="action-buttons-wrapper" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'nowrap', alignItems: 'center', justifyContent: 'flex-start' }}>
                    <button
                      className="action-button view-button"
                      style={{ fontWeight: 600, fontSize: '0.95rem', padding: '0.4rem 1rem', borderRadius: '0.4rem' }}
                      onClick={() => onView(client)}
                    >
                      View
                    </button>
                    <button
                      className="action-button edit-button"
                      style={{ fontWeight: 600, fontSize: '0.95rem', padding: '0.4rem 1rem', borderRadius: '0.4rem' }}
                      onClick={() => onEdit(client)}
                    >
                      Edit
                    </button>
                    <button
                      className="action-button delete-button"
                      style={{ fontWeight: 600, fontSize: '0.95rem', padding: '0.4rem 1rem', borderRadius: '0.4rem', background: '#fee2e2', color: '#ef4444', border: '1px solid #ef4444', margin: 0 }}
                      onClick={() => onDelete(client._id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ClientList;
