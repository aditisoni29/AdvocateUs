import React from "react";

const ClientList = ({
  clients,
  loading,
  error,
  onView,
  onEdit,
  onDelete,
  highlightedClientId,
}) => {
  const safeClients = Array.isArray(clients) ? clients : [];

  return (
    <>
      <style>{`
        .action-buttons-wrapper {
          display: flex;
          gap: 0.5rem;
          flex-direction: row;
          flex-wrap: nowrap;
          align-items: center;
          justify-content: flex-start;
        }
      `}</style>

      <div className="table-responsive">
        {loading ? (
          <p className="loading-message">Loading clients...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : safeClients.length === 0 ? (
          <div className="no-clients-message">No clients found.</div>
        ) : (
          <table className="client-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Company</th>
                <th>Status</th>
                <th>Type</th>
                <th>Tags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {safeClients.map((client) => (
                <tr
                  key={client._id}
                  style={
                    highlightedClientId === client._id
                      ? { background: "#e3f3ff" }
                      : {}
                  }
                >
                  <td>{client.email}</td>
                  <td>{client.company || "-"}</td>
                  <td>
                    <span className="status-active">
                      {client.status}
                    </span>
                  </td>
                  <td>
                    {client.type?.charAt(0).toUpperCase() +
                      client.type?.slice(1)}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                      {Array.isArray(client.tags) && client.tags.length > 0 ? (
                        client.tags.map((tag, idx) => (
                          <span key={idx} className="tag-chip">{tag}</span>
                        ))
                      ) : (
                        <em>None</em>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons-wrapper">
                      <button
                        className="action-button view-button"
                        onClick={() => onView(client)}
                      >
                        View
                      </button>
                      <button
                        className="action-button edit-button"
                        onClick={() => onEdit(client)}
                      >
                        Edit
                      </button>
                      <button
                        className="action-button delete-button"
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
    </>
  );
};

export default ClientList;
