import React from 'react';
import PropTypes from 'prop-types';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5001'; // fallback for safety

const DocumentVault = ({ documents = [], setDocuments, selectedClient }) => {
  if (!selectedClient || !selectedClient._id) return null;

  const handleUploadDocument = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      'application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg', 'image/png', 'text/plain'
    ];

    if (!validTypes.includes(file.type)) {
      alert('Invalid file type.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds 10MB');
      return;
    }

    const formData = new FormData();
    formData.append('document', file);

    try {
      const res = await fetch(`${API_BASE}/api/v1/client-docs/${selectedClient._id}/upload`, {
        method: 'POST',
        body: formData
      });

      const result = await res.json();
      if (res.ok) {
        setDocuments(prev => [...prev, result.path]);
      } else {
        alert(`Upload failed: ${result.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert('Upload failed');
    }
  };
  const handleDownloadDocument = (docPath) => {
  const link = document.createElement('a');
  link.href = `${API_BASE}/client-docs/${selectedClient._id}/download?filePath=${encodeURIComponent(docPath)}`;
  link.setAttribute('download', '');
  document.body.appendChild(link);
  link.click();
  link.remove();
};


  const handleDeleteDocument = async (docPath) => {
    if (!window.confirm('Delete this document?')) return;

    try {
      const res = await fetch(`${API_BASE}/api/v1/client-docs/${selectedClient._id}/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: docPath })
      });

      if (res.ok) {
        setDocuments(prev => prev.filter(p => p !== docPath));
      } else {
        const err = await res.json();
        alert('Delete failed: ' + (err.message || 'Unknown error'));
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert('Delete failed');
    }
  };

const handleOpenDocument = (docPath) => {
  const encoded = encodeURIComponent(docPath);
  const previewUrl = `${API_BASE}/client-docs/${selectedClient._id}/preview?filePath=${encoded}`;
  window.open(previewUrl, '_blank');
};


  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'pdf') return '📄';
    if (['doc', 'docx'].includes(ext)) return '📝';
    if (['xls', 'xlsx'].includes(ext)) return '📊';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return '🖼️';
    if (ext === 'txt') return '📋';
    return '📂';
  };

  const getFileSize = () => `~${(Math.random() * 5 + 1).toFixed(1)} MB`;

  return (
    <div className="p-5 bg-white rounded-lg shadow-sm">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">📁 Document Vault</h3>

      {/* Upload */}
      <div className="mb-6">
        <label className="block mb-1 text-sm font-medium text-gray-700">Upload Document</label>
        <input
          type="file"
          onChange={handleUploadDocument}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
          className="block w-full text-sm text-gray-600
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-100 file:text-blue-800 hover:file:bg-blue-200"
        />
        <p className="mt-1 text-xs text-gray-500">
          PDF, Word, Excel, Images, or Text files (Max 10MB)
        </p>
      </div>

      {/* Documents */}
      {documents.length > 0 ? (
        <div className="space-y-4">
          {documents.map((docPath, idx) => {
            const filename = docPath.split('/').pop();
            const name = filename.split('_').slice(1).join('_');

            return (
              <div key={idx} className="border border-black rounded-lg p-3 bg-gray-50 shadow-sm">
                <div className="flex items-center gap-3 text-sm text-gray-700 mb-1">
                  <span className="text-xl">{getFileIcon(filename)}</span>
                  <span className="font-medium break-words">{name}</span>
                </div>
                <p className="text-xs text-gray-500 mb-2">{getFileSize()}</p>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleOpenDocument(docPath)}
                    className="bg-blue-100 hover:bg-blue-200 text-blue-700 text-sm px-4 py-1 rounded-md transition"
                  >
                    Open
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(docPath)}
                    className="bg-red-100 hover:bg-red-200 text-red-700 text-sm px-4 py-1 rounded-md transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-md text-center">
          No documents uploaded yet.
        </p>
      )}
    </div>
  );
};

DocumentVault.propTypes = {
  documents: PropTypes.array.isRequired,
  setDocuments: PropTypes.func.isRequired,
  selectedClient: PropTypes.object.isRequired
};

export default DocumentVault;
