// src/components/CaptureFile.jsx
import axios from 'axios';
import { useEffect, useState } from 'react';
import io from 'socket.io-client';
// import FolderPickerModal from '../../components/admin/FolderPickerModal';

export default function CaptureFile() {
  const [incomingFile, setIncomingFile] = useState(null);
  const [showModal, setShowModal]       = useState(false);
  const folders = ['Legal Docs', 'Client Notes', 'Evidence'];

  // REST API base (for axios) *and* socket path prefix
  const API = process.env.REACT_APP_API_URL; 
  console.log('[CaptureFile] API    =', API);
  console.log('[CaptureFile] folders=', folders);

  useEffect(() => {
    // Connect Socket.IO under /api/v1/socket.io
    const socket = io(API, {
      path: '/api/v1/socket.io',
      transports: ['polling', 'websocket']
    });

    socket.on('connect', () => {
      console.log('[Socket.IO] Connected, id=', socket.id);
    });
    socket.on('connect_error', err => {
      console.error('[Socket.IO] connect_error', err);
    });
    socket.on('attachment:pending', ({ id, filename }) => {
      console.log('⚡️ incoming attachment:', id, filename);
      setIncomingFile({ id, filename });
      setShowModal(true);
    });
    socket.on('disconnect', reason => {
      console.warn('[Socket.IO] disconnected:', reason);
    });

    return () => {
      socket.off();
      socket.close();
    };
  }, [API]);

  const handleSelectFolder = async (folderName) => {
    if (!incomingFile) return;
    const { id, filename } = incomingFile;
    const url = `${API}/attachments/pending/${id}/save`;

    console.log('[DEBUG] POST to:', url, { folder: folderName });
    try {
      const res = await axios.post(url, { folder: folderName });
      console.log('✅ Save response:', res.data);
      alert(`Saved "${filename}" to "${folderName}"`);
    } catch (err) {
      console.error('❌ Save failed:', err);
      alert('Failed to save; see console');
    } finally {
      setShowModal(false);
    }
  };

  return (
    <div className="p-10">
      <h2 className="text-2xl font-semibold mb-4">📩 Live File Routing</h2>

      {incomingFile && (
        <p className="text-gray-700 mb-4">
          Incoming file: <strong>{incomingFile.filename}</strong>
        </p>
      )}

      {/* TODO: Restore FolderPickerModal import and usage when the component is available. */}
      {/* <FolderPickerModal
        isOpen   ={showModal}
        fileName ={incomingFile?.filename}
        folders  ={folders}
        onSelect ={handleSelectFolder}
        onClose  ={() => setShowModal(false)}
      /> */}
    </div>
  );
}
