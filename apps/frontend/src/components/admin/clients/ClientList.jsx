import React from 'react';
import '../../../styles/pages/clientmanagement.css';

const ClientList = ({ clients, loading, error, onView, onEdit, onDelete }) => {
  if (loading) return <p className="loading-message">Loading clients...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="client-list-container">
      <table className="client-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Company</th>
            <th>Status</th>
            <th>Type</th>
            <th>Tags</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {clients.length === 0 ? (
            <tr>
              <td colSpan="7" className="no-clients-message">No clients found</td>
            </tr>
          ) : (
            clients.map(client => (
              <tr key={client._id}>
                <td data-label="Name" className="font-medium">{client.name || '-'}</td>
                <td data-label="Email">{client.email || '-'}</td>
                <td data-label="Company">{client.company || '-'}</td>
                <td data-label="Status">
                  <span className={`
                    ${client.status === 'active' ? 'status-active' : ''}
                    ${client.status === 'inactive' ? 'status-inactive' : ''}
                    ${client.status === 'pending' ? 'status-pending' : ''}
                  `}>
                    {client.status || '-'}
                  </span>
                </td>
                <td data-label="Type">{client.type || '-'}</td>
                <td data-label="Tags" className="flex flex-wrap gap-1">
                  {client.tags && client.tags.length > 0 ? (
                    client.tags.map((tag, idx) => (
                      <span key={idx} className="tag-item">
                        {tag}
                      </span>
                    ))
                  ) : (
                    <span className="no-tag">None</span>
                  )}
                </td>
                <td data-label="Actions" className="actions-cell">
                  <div className="flex-space-x-2">
                    <button onClick={() => onView(client)} className="view-button">View</button>
                    <button onClick={() => onEdit(client)} className="edit-button">Edit</button>
                    <button onClick={() => onDelete(client._id)} className="delete-button">Delete</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ClientList;