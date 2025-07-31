import React, { useState } from 'react';
import {FaArrowLeft} from 'react-icons/fa';
import '../../../styles/pages/dashboard.css';

const mockContacts = [
  {
    id: 1,
    name: 'Sarah Johnson, Esq.',
    lastMessage: "I've reviewed your case documents.",
    unread: 2,
    status: 'online',
  },
  {
    id: 2,
    name: 'Michael Chen, Esq.',
    lastMessage: 'The hearing is scheduled for next Tuesday.',
    unread: 0,
    status: 'offline',
  },
];

const mockMessages = [
  {
    id: 1,
    sender: 'lawyer',
    content: "Hello, I've reviewed your case documents.",
    timestamp: '2025-05-06T14:30:00Z',
  },
  {
    id: 2,
    sender: 'client',
    content: "Thank you. What's your opinion on our position?",
    timestamp: '2025-05-06T14:35:00Z',
  },
];

const MessagesPage = () => {
  const [selectedContact, setSelectedContact] = useState(mockContacts[0]);
  const [messages, setMessages] = useState(mockMessages);
  const [message, setMessage] = useState('');

  const handleSendMessage = e => {
    e.preventDefault();
    if (!message.trim()) return;
    setMessages([
      ...messages,
      {
        id: messages.length + 1,
        sender: 'client',
        content: message,
        timestamp: new Date().toISOString(),
      },
    ]);
    setMessage('');
  };

  return (
    <div className="dashboard-page">
      <FaArrowLeft style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }} onClick={() => window.history.back()} />
      <div className="dashboard-header">
        <h1>Messages</h1>
      </div>
      <div className="dashboard-grid" style={{ gridTemplateColumns: '300px 1fr' }}>
        <div className="dashboard-card" style={{ minHeight: '400px' }}>
          <h3>Contacts</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {mockContacts.map(contact => (
              <li
                key={contact.id}
                style={{
                  padding: '0.7rem 0.5rem',
                  background: selectedContact.id === contact.id ? '#f0f4fa' : 'transparent',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  marginBottom: '0.3rem',
                }}
                onClick={() => setSelectedContact(contact)}
              >
                <div style={{ fontWeight: 600 }}>{contact.name}</div>
                <div style={{ fontSize: '0.9rem', color: '#888' }}>{contact.lastMessage}</div>
                {contact.unread > 0 && (
                  <span
                    style={{
                      color: '#fff',
                      background: '#2b6cb0',
                      borderRadius: '10px',
                      padding: '0 8px',
                      fontSize: '0.8rem',
                      marginLeft: '0.5rem',
                    }}
                  >
                    {contact.unread}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div
          className="dashboard-card"
          style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}
        >
          <h3>Conversation with {selectedContact.name}</h3>
          <div style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem' }}>
            {messages.map(msg => (
              <div
                key={msg.id}
                style={{
                  textAlign: msg.sender === 'client' ? 'right' : 'left',
                  margin: '0.5rem 0',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    background: msg.sender === 'client' ? '#e6f7ff' : '#f8fafc',
                    color: '#222',
                    borderRadius: '12px',
                    padding: '0.5rem 1rem',
                    maxWidth: '70%',
                  }}
                >
                  {msg.content}
                </span>
                <div style={{ fontSize: '0.8rem', color: '#888', marginTop: '0.2rem' }}>
                  {new Date(msg.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Type your message..."
              style={{ flex: 1, borderRadius: '6px', border: '1px solid #ccc', padding: '0.5rem' }}
            />
            <button type="submit" className="btn btn-primary">
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
