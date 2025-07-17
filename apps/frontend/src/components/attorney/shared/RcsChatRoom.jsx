import React, { useEffect, useRef, useState } from 'react';
import socket, { connectWithToken } from '../../../services/client/socket';
import { fetchThreads } from '../../../services/legal/threadService';
import Modal from './Modal';

const RcsChatRoom = ({ currentUser, onClose }) => {
  const [threads, setThreads] = useState([]);
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  // Fetch threads on mount
  useEffect(() => {
    setLoading(true);
    fetchThreads()
      .then(data => {
        setThreads(data);
        if (data.length > 0) setSelectedThreadId(data[0]._id);
      })
      .finally(() => setLoading(false));
  }, []);

  // Connect socket once (persistent)
  useEffect(() => {
    const token = localStorage.getItem('token');
    connectWithToken(token);
  }, []);

  // Join thread and set up listeners when selectedThreadId changes
  useEffect(() => {
    if (!selectedThreadId) return;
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
  }, [selectedThreadId, currentUser?._id]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Send message
  const handleSend = e => {
    e.preventDefault();
    if (!input.trim()) return;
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
    socket.emit('user:typing', { threadId: selectedThreadId });
  };

  return (
    <Modal isOpen={true} onClose={onClose}>
      <div style={{ display: 'flex', minWidth: 600, minHeight: 400, height: 500 }}>
        {/* Sidebar */}
        <div style={{ width: 200, borderRight: '1px solid #eee', background: '#f8fafc', padding: 0 }}>
          <div style={{ fontWeight: 700, padding: '16px 12px', borderBottom: '1px solid #eee', background: '#e0e7ff' }}>Chats</div>
          {loading ? (
            <div style={{ padding: 16 }}>Loading threads...</div>
          ) : threads.length === 0 ? (
            <div style={{ padding: 16, color: '#888' }}>No threads found.</div>
          ) : (
            threads.map(thread => (
              <div
                key={thread._id}
                onClick={() => setSelectedThreadId(thread._id)}
                style={{
                  padding: '12px 16px',
                  cursor: 'pointer',
                  background: selectedThreadId === thread._id ? '#c7d2fe' : 'transparent',
                  fontWeight: selectedThreadId === thread._id ? 600 : 400,
                  borderBottom: '1px solid #f1f5f9',
                }}
              >
                {thread.metadata?.title || thread.name || thread._id}
              </div>
            ))
          )}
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
            <button type="submit" style={{ marginLeft: 8, padding: '8px 16px', borderRadius: 6, background: '#6366f1', color: '#fff', border: 'none' }}>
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