// components/AttachmentRouter.jsx
import { useEffect, useState } from 'react';
import io from 'socket.io-client';

export default function AttachmentRouter() {
  const [pending, setPending] = useState(null);
  const socket = io(import.meta.env.REACT_APP_API_URL);

  useEffect(() => {
    socket.on('attachment:pending', data => {
      setPending(data);
    });
    return () => socket.off('attachment:pending');
  }, []);

  if (!pending) return null;

  return <FolderPickerModal 
    attachment={pending} 
    onClose={() => setPending(null)} />;
}
