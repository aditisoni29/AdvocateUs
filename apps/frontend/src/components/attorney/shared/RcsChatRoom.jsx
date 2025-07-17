import React, { useEffect, useRef, useState } from 'react';
import { useSocket } from '../../../context/SocketContext';
import api from '../../../services/legal/axios.js';
import { fetchThreads } from '../../../services/legal/threadService';
import Modal from './Modal';

// Helper to deduplicate threads by _id
function dedupeThreads(threads) {
  const map = new Map();
  for (const t of threads) {
    map.set(t._id, t);
  }
  return Array.from(map.values());
}

const RcsChatRoom = ({ currentUser, onClose }) => {
  const { socket, isConnected } = useSocket();
  const [threads, setThreads] = useState([]);
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [onlineLawyers, setOnlineLawyers] = useState([]); // NEW
  const [adminUser, setAdminUser] = useState(null); // NEW for attorney sidebar
  // const [socketConnected, setSocketConnected] = useState(socket.connected); // Track socket connection
  const messagesEndRef = useRef(null);

  // Fetch threads on mount (for non-admin/firm)
  useEffect(() => {
    if (currentUser?.role === 'admin' || currentUser?.role === 'firm') return;
    setLoading(true);
    fetchThreads()
      .then(data => {
        // Only show threads where the firm/admin has sent a message
        // (Assuming fetchThreads returns all threads for the attorney)
        setThreads(dedupeThreads(data));
        if (data.length > 0) setSelectedThreadId(data[0]._id);
      })
      .finally(() => setLoading(false));
  }, [currentUser?.role]);

  // When adding a new thread, always deduplicate
  const addThread = (thread) => {
    setThreads(prev => dedupeThreads([...prev, thread]));
  };

  // If you have any socket event that updates threads, deduplicate there too
  // Example:
  // socket.on('thread:created', (thread) => {
  //   setThreads(prev => dedupeThreads([...prev, thread]));
  // });

  // Fetch online lawyers for admin/firm and set up socket listeners after connecting
  useEffect(() => {
    console.log('Firm RCS Sidebar useEffect:', { role: currentUser?.role, isConnected });
    if (currentUser?.role !== 'admin' && currentUser?.role !== 'firm') return;
    console.log('Firm RCS: isConnected', isConnected, 'role', currentUser?.role);
    if (!isConnected) return;
    setLoading(true);
    console.log('Fetching /lawyers for online status');
    api.get('/lawyers').then(res => {
      console.log('Firm RCS: /lawyers response', res.data);
      setOnlineLawyers(res.data.filter(lawyer => lawyer.isOnline));
      setLoading(false);
    });
    // Set up socket listeners only after connecting
    const handleLawyerStatusChanged = ({ lawyerId, status }) => {
      setOnlineLawyers(prev => {
        if (status === 'online') {
          if (prev.some(l => l._id === lawyerId)) return prev;
          api.get(`/lawyers/${lawyerId}`).then(res => {
            setOnlineLawyers(p => [...p, { ...res.data, isOnline: true }]);
          });
          return prev;
        } else {
          return prev.filter(l => l._id !== lawyerId);
        }
      });
    };
    socket.on('lawyerStatusChanged', handleLawyerStatusChanged);
    return () => {
      socket.off('lawyerStatusChanged', handleLawyerStatusChanged);
    };
  }, [currentUser?.role, isConnected]);

  // Remove fetching of admin/firm user for attorney
  // useEffect(() => {
  //   if (currentUser?.role !== 'lawyer') return;
  //   api.get('/users?role=admin').then(res => {
  //     setAdminUser(res.data[0]); // Adjust if response shape is different
  //   });
  // }, [currentUser?.role]);

  // (Removed: connectWithToken logic, now handled by context)

  // Track socket connection status
  // (Removed: socketConnected state, now use isConnected from context)

  // Join thread and set up listeners when selectedThreadId changes
  useEffect(() => {
    if (!selectedThreadId || !isConnected) return;
    socket.emit('join-thread', { threadId: selectedThreadId });

    // Receive message history
    const handleHistory = msgs => setMessages(msgs);
    socket.on('thread:history', handleHistory);

    // Receive new messages
    const handleReceive = msg => setMessages(prev => [...prev, msg]);
    socket.on('message:receive', handleReceive);

    // Typing indicator
    const handleTyping = ({ userId }) => {
      if (userId !== currentUser._id) setOtherTyping(true);
      setTimeout(() => setOtherTyping(false), 2000);
    };
    socket.on('user:typing', handleTyping);

    // Clean up listeners only (not connection or leave-thread)
    return () => {
      socket.off('thread:history', handleHistory);
      socket.off('message:receive', handleReceive);
      socket.off('user:typing', handleTyping);
    };
  }, [selectedThreadId, currentUser?._id, isConnected]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Send message
  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !isConnected) return;
    socket.emit('message:send', {
      threadId: selectedThreadId,
      messageText: input,
      messageType: 'text',
      mentions: [],
    });
    setInput('');
  };

  // Typing event
  const handleInput = e => {
    setInput(e.target.value);
    if (isConnected && selectedThreadId) {
      socket.emit('user:typing', { threadId: selectedThreadId });
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div style={{ display: 'flex', minWidth: 600, minHeight: 400, height: 500 }}>
        {/* Sidebar */}
        <div style={{ width: 250, borderRight: '1px solid #eee', background: '#f8fafc', padding: 0, display: 'flex', flexDirection: 'column' }}>
          {/* Only show Online Lawyers for firm/admin */}
          { (currentUser?.role === 'admin' || currentUser?.role === 'firm') && (
            <>
              <div style={{ fontWeight: 700, padding: '12px 12px 8px 12px', borderBottom: '1px solid #eee', background: '#e0e7ff' }}>
                Online Lawyers
              </div>
              {loading ? (
                <div style={{ padding: 16 }}>Loading lawyers...</div>
              ) : onlineLawyers.length === 0 ? (
                <div style={{ padding: 16, color: '#888' }}>No lawyers online.</div>
              ) : (
                onlineLawyers.map(lawyer => (
                  <div
                    key={lawyer._id}
                    onClick={async () => {
                      try {
                        const res = await api.post('/chat/threads', {
                          participantIds: [currentUser._id, lawyer._id]
                        });
                        const thread = res.data;
                        addThread(thread);
                        setSelectedThreadId(thread._id);
                      } catch (err) {
                        alert('Failed to start chat: ' + (err.response?.data?.message || err.message));
                      }
                    }}
                    style={{
                      padding: '10px 16px',
                      cursor: 'pointer',
                      background: 'transparent',
                      fontWeight: 400,
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    {lawyer.firstName} {lawyer.lastName}
                  </div>
                ))
              )}
            </>
          )}
          {/* Active Threads Section */}
          <div style={{ fontWeight: 700, padding: '12px 12px 8px 12px', borderBottom: '1px solid #eee', background: '#e0e7ff', marginTop: 8 }}>
            Active Chats
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {threads.length === 0 ? (
              <div style={{ padding: 16, color: '#888' }}>No active chats.</div>
            ) : (
              threads.map(thread => {
                // For attorney, show the firm/admin participant in the thread
                let other;
                if (currentUser?.role === 'lawyer') {
                  other = thread.participantsDetails?.find(p => p.role === 'firm' || p.role === 'admin');
                } else {
                  // For firm/admin, show the lawyer
                  const otherId = thread.participants.find(id => id !== currentUser._id);
                  other = onlineLawyers.find(l => l._id === otherId) || { firstName: 'Lawyer', lastName: otherId?.slice(-4) };
                }
                return (
                  <div
                    key={thread._id}
                    onClick={() => setSelectedThreadId(thread._id)}
                    style={{
                      padding: '10px 16px',
                      cursor: 'pointer',
                      background: selectedThreadId === thread._id ? '#c7d2fe' : 'transparent',
                      fontWeight: selectedThreadId === thread._id ? 600 : 400,
                      borderBottom: '1px solid #f1f5f9',
                    }}
                  >
                    {other ? `${other.firstName} ${other.lastName}` : 'Unknown'} <span style={{ color: '#888', fontSize: 12 }}>({thread._id.slice(-4)})</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
        {/* Chat Window */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: 12, borderBottom: '1px solid #eee' }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{ margin: '8px 0', textAlign: msg.sender_id === currentUser._id ? 'right' : 'left' }}>
                <div style={{ display: 'inline-block', background: msg.sender_id === currentUser._id ? '#e0e7ff' : '#f1f5f9', borderRadius: 8, padding: '6px 12px' }}>
                  <span>{msg.message_text}</span>
                </div>
              </div>
            ))}
            {otherTyping && <div style={{ fontStyle: 'italic', color: '#888' }}>Someone is typing...</div>}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSend} style={{ display: 'flex', padding: 8 }}>
            <input
              type="text"
              value={input}
              onChange={handleInput}
              placeholder="Type a message..."
              style={{ flex: 1, borderRadius: 6, border: '1px solid #ccc', padding: 8 }}
            />
            <button
              type="submit"
              style={{ marginLeft: 8, padding: '8px 16px', borderRadius: 6, background: '#6366f1', color: '#fff', border: 'none' }}
              disabled={!selectedThreadId || !input.trim() || !isConnected}
            >
              Send
            </button>
          </form>
          <button onClick={onClose} style={{ margin: 8, alignSelf: 'flex-end', background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}>Close</button>
        </div>
      </div>
    </Modal>
  );
};

export default RcsChatRoom; 