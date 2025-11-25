import React from 'react';
import PropTypes from 'prop-types';

const API_BASE = process.env.REACT_APP_API_BASE_URL;

const DocumentVault = ({ documents = [], setDocuments, selectedClient }) => {
  if (!selectedClient || !selectedClient._id) return null;

  const handleUploadDocument = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'text/plain',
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
      const res = await fetch(
        `${API_BASE}/client-docs/${selectedClient._id}/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );
      const result = await res.json();
      if (res.ok) {
        setDocuments((prev) => [...prev, result.path]);
      } else {
        alert(`Upload failed: ${result.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Upload error:', err);
      alert('Upload failed');
    }
  };

  const handleDeleteDocument = async (docPath) => {
    if (!window.confirm('Delete this document?')) return;

    try {
      const res = await fetch(
        `${API_BASE}/client-docs/${selectedClient._id}/delete`,
        {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: docPath }),
        }
      );

      if (res.ok) {
        setDocuments((prev) => prev.filter((p) => p !== docPath));
      } else {
        const err = await res.json();
        alert('Delete failed: ' + (err.message || 'Unknown error'));
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Delete failed');
    }
  };

  const handleOpenDocument = (docPath) => {
    const url = `${API_BASE}/client-docs/${selectedClient._id}/download?filePath=${encodeURIComponent(docPath)}`;
    window.open(url, '_blank');
  };

  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase();
    switch (ext) {
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'xls':
      case 'xlsx':
        return '📊';
      case 'jpg':
      case 'jpeg':
      case 'png':
        return '🖼️';
      case 'txt':
        return '📋';
      default:
        return '📂';
    }
  };

  return (
    <div className="document-vault p-4 bg-white rounded-lg shadow">
      <h3 className="text-xl font-semibold mb-4 text-gray-800 flex items-center gap-2">
        📁 Document Vault
      </h3>

      {/* Upload section */}
      <div className="mb-6">
        <label className="block mb-2 text-sm font-medium text-gray-700">
          Upload Document
        </label>
        <input
          type="file"
          onChange={handleUploadDocument}
          className="block w-full text-sm text-gray-600
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-100 file:text-blue-700
            hover:file:bg-blue-200"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.txt"
        />
        <p className="mt-1 text-xs text-gray-500">
          PDF, Word, Excel, Images, or Text files (Max 10MB)
        </p>
      </div>

      {/* Document list */}
      {documents.length > 0 ? (
        <div className="space-y-3 max-h-[300px] overflow-y-auto">
          {documents.map((docPath, idx) => {
            const filename = docPath.split('/').pop();
            const displayName =
              filename?.split('_').slice(1).join('_') || filename;
            const ext = filename?.split('.').pop().toUpperCase() || 'DOC';

            return (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 bg-white shadow-sm border border-gray-200 px-4 py-3 rounded-xl hover:shadow-md transition text-sm"
              >
                {/* Left: Icon + Name + Ext */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="text-2xl text-blue-600">
                    {getFileIcon(filename)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 truncate max-w-[200px]">
                      {displayName}
                    </p>
                    <div className="flex gap-2 items-center text-xs text-gray-500 mt-0.5">
                      <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs font-medium">
                        {ext}
                      </span>
                      <span>~{(Math.random() * 10 + 1).toFixed(1)}MB</span>
                    </div>
                  </div>
                </div>

                {/* Right: Open + Delete */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenDocument(docPath)}
                    className="px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 transition-all duration-200 font-medium text-sm border border-transparent hover:border-blue-300 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                    title="Open document"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 inline mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                    Open
                  </button>
                  <button
                    onClick={() => handleDeleteDocument(docPath)}
                    className="px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 transition-all duration-200 font-medium text-sm border border-transparent hover:border-red-300 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                    title="Delete document"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 inline mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 text-center bg-gray-50 rounded-xl text-gray-500">
          No documents uploaded yet.
        </div>
      )}
    </div>
  );
};

DocumentVault.propTypes = {
  documents: PropTypes.array.isRequired,
  setDocuments: PropTypes.func.isRequired,
  selectedClient: PropTypes.object.isRequired,
};

export default DocumentVault;
