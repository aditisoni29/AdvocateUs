import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../context/client/AuthContext';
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

// Add helper for avatar
function getAvatar(user) {
  if (!user) return '';
  if (user.avatarUrl) return <img src={user.avatarUrl} alt="avatar" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', marginRight: 10, border: '2px solid #fff', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }} />;
  const initials = (user.firstName?.[0] || '') + (user.lastName?.[0] || '');
  return (
    <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#3b82f6', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16, marginRight: 10, border: '2px solid #fff', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>{initials}</div>
  );
}

// Helper for tooltip
function Tooltip({ text, children }) {
  const [show, setShow] = React.useState(false);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <span style={{
          position: 'absolute', bottom: '120%', left: '50%', transform: 'translateX(-50%)',
          background: '#222', color: '#fff', padding: '4px 10px', borderRadius: 6, fontSize: 12, whiteSpace: 'nowrap',
          boxShadow: '0 2px 8px rgba(0,0,0,0.12)', zIndex: 10
        }}>{text}</span>
      )}
    </span>
  );
}

// Typing animation (three bouncing dots)
function TypingDots() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#6366f1',
          margin: '0 2px',
          animation: `bounce 1s ${i * 0.2}s infinite alternate`,
        }} />
      ))}
      <style>{`
        @keyframes bounce {
          0% { transform: translateY(0); opacity: 0.7; }
          100% { transform: translateY(-7px); opacity: 1; }
        }
      `}</style>
    </span>
  );
}

const RcsChatRoom = ({ onClose, participantId }) => {
  const { currentUser } = useAuth();
  const { socket, isConnected } = useSocket();
  const [threads, setThreads] = useState([]);
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState([]); // NEW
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

  // Fetch online employees for admin/firm and set up socket listeners after connecting
  useEffect(() => {
    console.log('Firm RCS Sidebar useEffect:', { role: currentUser?.role, isConnected });
    if (currentUser?.role !== 'admin' && currentUser?.role !== 'firm') return;
    console.log('Firm RCS: isConnected', isConnected, 'role', currentUser?.role);
    if (!isConnected) return;
    setLoading(true);
    console.log('Fetching /lawyers for online status');
    api.get('/lawyers').then(res => {
      console.log('Firm RCS: /lawyers response', res.data);
      // Handle the response structure: { lawyers: [...], total: number }
      const employeesList = res.data.lawyers || res.data || [];
      setEmployees(employeesList); // store all employees
      setLoading(false);
    }).catch(err => {
      console.error('Firm RCS: Failed to fetch employees:', err);
      setLoading(false);
    });
    // Set up socket listeners only after connecting
    const handleEmployeeStatusChanged = ({ lawyerId, status }) => {
      setEmployees(prev =>
        prev.map(l =>
          l._id === lawyerId ? { ...l, isOnline: status === 'online' } : l
        )
      );
    };
    socket.on('lawyerStatusChanged', handleEmployeeStatusChanged);
    return () => {
      socket.off('lawyerStatusChanged', handleEmployeeStatusChanged);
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

  // Focus or create thread with participantId if provided
  useEffect(() => {
    if (!participantId || !currentUser?._id || !threads) return;
    console.log('RCS DEBUG: Looking for thread with participantId:', participantId, 'currentUser:', currentUser._id, 'threads:', JSON.stringify(threads, null, 2));
    const thread = threads.find(
      t =>
        t.participants &&
        t.participants.map(String).includes(String(currentUser._id)) &&
        t.participants.map(String).includes(String(participantId))
    );
    if (thread) {
      console.log('RCS DEBUG: Found thread:', thread);
      setSelectedThreadId(thread._id);
    } else {
             console.log('RCS DEBUG: No thread found, creating new thread');
       api.post('/v1/chat/threads', {
         participantIds: [currentUser._id, participantId]
       })
        .then(res => {
          console.log('RCS DEBUG: Created new thread:', res.data);
          addThread(res.data);
          setSelectedThreadId(res.data._id);
          // Optionally refetch threads here
        })
        .catch(err => {
          console.error('RCS DEBUG: Failed to create thread:', err);
        });
    }
  }, [participantId, threads, currentUser?._id]);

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

  useEffect(() => {
    console.log('ATTORNEY CHAT DEBUG: currentUser._id:', currentUser?._id, 'participantId:', participantId);
  }, [currentUser?._id, participantId]);

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div style={{ display: 'flex', minWidth: 600, minHeight: 400, height: 500, background: '#f4f6fa', borderRadius: 16, boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        {/* Only show sidebar if not focused on a participant */}
        {!participantId && (
          <div style={{ width: 270, borderRight: '1px solid #e5e7eb', background: '#fff', padding: 0, display: 'flex', flexDirection: 'column', borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }}>
            {/* Search bar */}
            <div style={{ padding: '12px 12px 8px 12px', borderBottom: '1px solid #e5e7eb', background: '#f1f5f9' }}>
              <input type="text" placeholder="Search..." style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #d1d5db', fontSize: 15, outline: 'none', background: '#fff' }} />
            </div>
            {/* Only show Online Employees for firm/admin */}
            { (currentUser?.role === 'admin' || currentUser?.role === 'firm') && (
              <>
                <div style={{ fontWeight: 700, padding: '12px 12px 8px 12px', borderBottom: '1px solid #e5e7eb', background: '#e0e7ff', color: '#1e293b' }}>
                  Online Employees
                </div>
                {loading ? (
                  <div style={{ padding: 16 }}>Loading employees...</div>
                ) : employees.length === 0 ? (
                  <div style={{ padding: 16, color: '#888' }}>No employees online.</div>
                ) : (
                  employees.map(employee => (
                    <div
                      key={employee._id}
                                             onClick={async () => {
                         try {
                           const res = await api.post('/v1/chat/threads', {
                             participantIds: [currentUser._id, employee._id]
                           });
                           const thread = res.data;
                           addThread(thread);
                           setSelectedThreadId(thread._id);
                         } catch (err) {
                           alert('Failed to start chat: ' + (err.response?.data?.message || err.message));
                         }
                       }}
                      style={{
                        display: 'flex', alignItems: 'center',
                        padding: '10px 16px',
                        cursor: 'pointer',
                        background: 'transparent',
                        fontWeight: 400,
                        borderBottom: '1px solid #f1f5f9',
                        transition: 'background 0.15s, box-shadow 0.15s',
                        borderLeft: selectedThreadId && threads.find(t => t.participants.includes(employee._id) && t._id === selectedThreadId) ? '4px solid #6366f1' : '4px solid transparent',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                      onMouseOver={e => e.currentTarget.style.background = '#f3f4f6'}
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                    >
                      {getAvatar(employee)}
                      <span>{employee.firstName} {employee.lastName}</span>
                      <Tooltip text={employee.isOnline ? 'Online now' : 'Offline'}>
                        <span style={{ marginLeft: 8, width: 10, height: 10, borderRadius: '50%', background: employee.isOnline ? '#22c55e' : '#d1d5db', display: 'inline-block', border: '1.5px solid #fff', boxShadow: '0 1px 2px rgba(0,0,0,0.04)', transition: 'background 0.2s' }}></span>
                      </Tooltip>
                    </div>
                  ))
                )}
              </>
            )}
            {/* Active Threads Section */}
            <div style={{ fontWeight: 700, padding: '12px 12px 8px 12px', borderBottom: '1px solid #e5e7eb', background: '#e0e7ff', color: '#1e293b', marginTop: 8 }}>
              Active Chats
            </div>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {threads.length === 0 ? (
                <div style={{ padding: 16, color: '#888' }}>No active chats.</div>
              ) : (
                threads.map(thread => {
                  let other;
                  if (currentUser?.role === 'lawyer') {
                    other = thread.participantsDetails?.find(p => p.role === 'firm' || p.role === 'admin');
                  } else {
                    const otherId = thread.participants.find(id => id !== currentUser._id);
                    other = employees.find(l => l._id === otherId) || { firstName: 'Employee', lastName: otherId?.slice(-4) };
                  }
                  return (
                    <div
                      key={thread._id}
                      onClick={() => setSelectedThreadId(thread._id)}
                      style={{
                        display: 'flex', alignItems: 'center',
                        padding: '10px 16px',
                        cursor: 'pointer',
                        background: selectedThreadId === thread._id ? '#c7d2fe' : 'transparent',
                        fontWeight: selectedThreadId === thread._id ? 600 : 400,
                        borderBottom: '1px solid #f1f5f9',
                        transition: 'background 0.15s',
                      }}
                      onMouseOver={e => e.currentTarget.style.background = '#f3f4f6'}
                      onMouseOut={e => e.currentTarget.style.background = selectedThreadId === thread._id ? '#c7d2fe' : 'transparent'}
                    >
                      {getAvatar(other)}
                      <span>{other ? `${other.firstName} ${other.lastName}` : 'Unknown'}</span>
                      <span style={{ marginLeft: 8, width: 10, height: 10, borderRadius: '50%', background: '#d1d5db', display: 'inline-block', border: '1.5px solid #fff', boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}></span>
                      <span style={{ color: '#888', fontSize: 12, marginLeft: 'auto' }}>({thread._id.slice(-4)})</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
        {/* Chat Window */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f9fafb', borderTopRightRadius: 16, borderBottomRightRadius: 16 }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: 24, borderBottom: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {messages.map((msg, idx) => {
              const isMe = msg.sender_id === currentUser._id;
              // Find the other participant for this message
              const otherParticipant = threads.find(t => t._id === selectedThreadId)?.participantsDetails?.find(
                p => p._id !== currentUser._id
              ) || { firstName: 'User', lastName: '' };
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: isMe ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8 }}>
                  {getAvatar(isMe ? currentUser : otherParticipant)}
                  <div style={{
                    background: isMe ? '#6366f1' : '#fff',
                    color: isMe ? '#fff' : '#1e293b',
                    borderRadius: 16,
                    padding: '10px 16px',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                    maxWidth: 360,
                    minWidth: 60,
                    wordBreak: 'break-word',
                    fontSize: 15,
                    position: 'relative',
                  }}>
                    <span>{msg.message_text}</span>
                    <div style={{ fontSize: 11, color: isMe ? '#dbeafe' : '#64748b', marginTop: 4, textAlign: isMe ? 'right' : 'left' }}>{msg.sent_at ? new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</div>
                  </div>
                </div>
              );
            })}
            {otherTyping && <div style={{ fontStyle: 'italic', color: '#888', margin: '8px 0 0 8px', display: 'flex', alignItems: 'center', gap: 6 }}><TypingDots />&nbsp;Someone is typing...</div>}
            <div ref={messagesEndRef} />
          </div>
          {/* Sticky Input Bar */}
          <form onSubmit={handleSend} style={{ display: 'flex', alignItems: 'center', padding: 16, background: '#fff', borderBottomRightRadius: 16, borderTop: '1px solid #e5e7eb', gap: 8, boxShadow: '0 -2px 8px rgba(0,0,0,0.02)' }}>
            <button type="button" style={{ background: 'none', border: 'none', fontSize: 22, color: '#6366f1', cursor: 'pointer', marginRight: 4 }} title="Emoji">😊</button>
            <button type="button" style={{ background: 'none', border: 'none', fontSize: 22, color: '#6366f1', cursor: 'pointer', marginRight: 4 }} title="Attach File">📎</button>
            <input
              type="text"
              value={input}
              onChange={handleInput}
              placeholder="Type a message..."
              style={{ flex: 1, borderRadius: 8, border: '1px solid #d1d5db', padding: 10, fontSize: 15, outline: 'none', background: '#f9fafb' }}
            />
            <button
              type="submit"
              style={{ marginLeft: 8, padding: '10px 20px', borderRadius: 8, background: '#6366f1', color: '#fff', border: 'none', fontWeight: 600, fontSize: 15, boxShadow: '0 1px 4px rgba(0,0,0,0.04)', cursor: 'pointer', transition: 'background 0.15s' }}
              disabled={!selectedThreadId || !input.trim() || !isConnected}
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </Modal>
  );
};

export default RcsChatRoom; 