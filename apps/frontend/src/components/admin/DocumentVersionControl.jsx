// src/components/DocumentVersionControl.jsx

import axios from 'axios';
import { Clock, Download, RotateCw, UploadCloud, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';

export default function DocumentVersionControl({ docId }) {
  const [versions, setVersions] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [rollingBack, setRollingBack] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [rollbackTarget, setRollbackTarget] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef();

  const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1').replace(/\/+$/, '');

  // Fetch version history
  const fetchVersions = async () => {
    if (!docId) return;
    try {
      const token = localStorage.getItem('authToken');
      const res = await axios.get(
        `${API_BASE}/documents/${docId}/versions`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      setVersions(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error loading versions:', err);
      toast.error('Failed to load versions');
    }
  };

  useEffect(() => {
    fetchVersions();
  }, [docId]);

  // Upload new version
  const handleUpload = async () => {
    if (!file) {
      return toast.error('Select a file first');
    }
    setUploading(true);
    setUploadProgress(0);
    const form = new FormData();
    form.append('file', file);
    form.append('changeSummary', 'User uploaded new version');
    try {
      const token = localStorage.getItem('authToken');
      await axios.post(
        `${API_BASE}/documents/${docId}/version`,
        form,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
            }
          },
        }
      );
      toast.success('Version saved');
      setFile(null);
      fetchVersions();
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Download version
  const handleDownload = async (version) => {
    try {
      window.open(version.versionUrl, '_blank');
    } catch (err) {
      toast.error('Download failed');
    }
  };

  // Rollback
  const handleRollback = (version) => {
    setRollbackTarget(version);
    setShowConfirm(true);
  };

  const confirmRollback = async () => {
    if (!rollbackTarget) return;
    setRollingBack(true);
    try {
      const token = localStorage.getItem('authToken');
      await axios.post(
        `${API_BASE}/documents/${docId}/versions/${rollbackTarget._id}/rollback`,
        {},
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      toast.success(`Rolled back to selected version`);
      fetchVersions();
    } catch (err) {
      console.error('Rollback error:', err);
      toast.error('Rollback failed');
    } finally {
      setRollingBack(false);
      setShowConfirm(false);
      setRollbackTarget(null);
    }
  };

  // Drag and drop handlers
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8 mt-8 border border-gray-200">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 text-blue-900">
        <Clock className="text-yellow-500" /> Document Version Control
      </h2>
      {/* Upload Section */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3 text-gray-800 border-b pb-2">Upload New Version</h3>
        <div
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 mb-3 transition-colors ${uploading ? 'border-gray-300 bg-gray-100' : 'border-blue-300 bg-blue-50 hover:bg-blue-100'}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          style={{ cursor: uploading ? 'not-allowed' : 'pointer' }}
          onClick={() => !uploading && fileInputRef.current.click()}
        >
          <UploadCloud size={40} className="text-blue-500 mb-2" />
          <span className="text-gray-700 font-medium mb-1">Drag & drop a .pdf or .docx file here, or click to select</span>
          <input
            ref={fileInputRef}
            id="versionFile"
            type="file"
            accept=".docx,.pdf"
            onChange={e => setFile(e.target.files[0])}
            className="hidden"
            disabled={uploading}
          />
          {file && (
            <div className="mt-3 flex items-center gap-2 bg-white border border-blue-200 rounded px-3 py-1">
              <span className="text-blue-700 font-semibold">{file.name}</span>
              <button
                className="ml-2 text-red-500 hover:text-red-700 text-xs font-bold"
                onClick={e => { e.stopPropagation(); setFile(null); }}
                disabled={uploading}
                title="Remove file"
              >✕</button>
            </div>
          )}
          {uploading && (
            <div className="w-full mt-4">
              <div className="h-2 bg-blue-100 rounded-full overflow-hidden">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <div className="text-xs text-gray-500 mt-1 text-center">Uploading… {uploadProgress}%</div>
            </div>
          )}
        </div>
        <button
          onClick={handleUpload}
          disabled={uploading || !file}
          className="mt-2 px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold shadow hover:bg-blue-700 disabled:opacity-50"
        >
          {uploading ? 'Saving…' : 'Save Version'}
        </button>
      </div>
      {/* Divider */}
      <div className="border-t border-gray-200 my-6"></div>
      {/* Version History Section */}
      <div>
        <h3 className="text-lg font-semibold mb-3 text-gray-800 border-b pb-2">Version History</h3>
        {versions.length === 0 ? (
          <p className="text-gray-500">No versions found for this document.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg shadow-sm">
              <thead>
                <tr className="bg-blue-50 text-blue-900">
                  <th className="py-2 px-4 text-left font-semibold">Version</th>
                  <th className="py-2 px-4 text-left font-semibold">Date</th>
                  <th className="py-2 px-4 text-left font-semibold">User</th>
                  <th className="py-2 px-4 text-left font-semibold">Summary</th>
                  <th className="py-2 px-4 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {versions.map((v, idx) => (
                  <tr key={v._id} className="border-b hover:bg-blue-50 transition">
                    <td className="py-2 px-4">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${idx === versions.length - 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
                        title={idx === versions.length - 1 ? 'Current Version' : 'Previous Version'}>
                        v{versions.length - idx}
                        {idx === versions.length - 1 && <span className="ml-1">(current)</span>}
                      </span>
                    </td>
                    <td className="py-2 px-4 text-gray-700">{v.timestamp ? new Date(v.timestamp).toLocaleString() : '-'}</td>
                    <td className="py-2 px-4 text-gray-700 flex items-center gap-2">
                      <User size={16} className="inline-block text-blue-400" />
                      {v.updatedBy || '—'}
                    </td>
                    <td className="py-2 px-4 text-gray-700">{v.changeSummary || '-'}</td>
                    <td className="py-2 px-4 text-center flex gap-2 justify-center">
                      <button
                        className="text-blue-600 hover:text-blue-800"
                        title="Download this version"
                        onClick={() => handleDownload(v)}
                      >
                        <Download size={18} />
                      </button>
                      <button
                        className="text-red-600 hover:text-red-800"
                        title="Rollback to this version"
                        onClick={() => handleRollback(v)}
                        disabled={rollingBack || idx === versions.length - 1}
                      >
                        <RotateCw size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Rollback Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-sm w-full">
            <h4 className="text-lg font-bold mb-3 text-gray-800">Confirm Rollback</h4>
            <p className="mb-6 text-gray-600">Are you sure you want to rollback to this version? This will overwrite the current document.</p>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300"
                onClick={() => setShowConfirm(false)}
                disabled={rollingBack}
              >Cancel</button>
              <button
                className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50"
                onClick={confirmRollback}
                disabled={rollingBack}
              >{rollingBack ? 'Rolling back…' : 'Confirm'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
