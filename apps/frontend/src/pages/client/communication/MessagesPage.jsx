import React, { useState, useRef, useEffect } from 'react';
import { FaArrowLeft, FaPaperPlane, FaSearch, FaEllipsisV, FaPhone, FaVideo } from 'react-icons/fa';
import './MessagesPage.css';

const mockContacts = [
  {
    id: 1,
    name: 'Sarah Johnson, Esq.',
    lastMessage: "I've reviewed your case documents.",
    unread: 2,
    status: 'online',
    avatar: 'https://i.pravatar.cc/150?img=1',
    lastSeen: new Date(),
  },
  {
    id: 2,
    name: 'Michael Chen, Esq.',
    lastMessage: 'The hearing is scheduled for next Tuesday.',
    unread: 0,
    status: 'offline',
    avatar: 'https://i.pravatar.cc/150?img=18',
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  },
  {
    id: 3,
    name: 'Jennifer Davis, Esq.',
    lastMessage: 'Let me know if you need any clarification.',
    unread: 1,
    status: 'online',
    avatar: 'https://i.pravatar.cc/150?img=5',
    lastSeen: new Date(),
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
  {
    id: 3,
    sender: 'lawyer',
    content: 'I believe we have a strong case. The evidence clearly supports your claim, and precedent cases are in our favor. I will outline the comprehensive strategy tomorrow.',
    timestamp: '2025-05-06T14:40:00Z',
  },
  {
    id: 4,
    sender: 'client',
    content: 'That sounds promising. Should I prepare any additional documents?',
    timestamp: '2025-05-06T14:45:00Z',
  },
];

const MessagesPage = () => {
  const [selectedContact, setSelectedContact] = useState(mockContacts[0]);
  const [messages, setMessages] = useState(mockMessages);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showMobileChat, setShowMobileChat] = useState(false);
  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = e => {
    e.preventDefault();
    if (!message.trim()) return;
    
    const newMessage = {
      id: messages.length + 1,
      sender: 'client',
      content: message.trim(),
      timestamp: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, newMessage]);
    setMessage('');
    messageInputRef.current?.focus();
  };

  const handleContactSelect = (contact) => {
    setSelectedContact(contact);
    setShowMobileChat(true);
    // Mark as read
    contact.unread = 0;
  };

  const handleBackToContacts = () => {
    setShowMobileChat(false);
  };

  const filteredContacts = mockContacts.filter(contact =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getLastSeenText = (contact) => {
    if (contact.status === 'online') return 'Active now';
    
    const now = new Date();
    const lastSeen = new Date(contact.lastSeen);
    const diffInMinutes = (now - lastSeen) / (1000 * 60);
    
    if (diffInMinutes < 60) {
      return `Last seen ${Math.floor(diffInMinutes)} minutes ago`;
    } else if (diffInMinutes < 1440) {
      return `Last seen ${Math.floor(diffInMinutes / 60)} hours ago`;
    } else {
      return `Last seen ${Math.floor(diffInMinutes / 1440)} days ago`;
    }
  };

  return (
    <div className="messages-page">
      <div className="messages-container">
        {/* Contacts Sidebar */}
        <div className={`contacts-sidebar ${showMobileChat ? 'mobile-hidden' : ''}`}>
          <div className="sidebar-header">
            <FaArrowLeft className="back-icon" onClick={() => window.history.back()} />
            <h2>Messages</h2>
          </div>
          
          {/* Search Bar */}
          <div className="search-container">
            <div className="search-input-wrapper">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          <div className="contacts-list">
            {filteredContacts.map(contact => (
              <div
                key={contact.id}
                className={`contact-item ${selectedContact.id === contact.id ? 'selected' : ''}`}
                onClick={() => handleContactSelect(contact)}
              >
                <div className="contact-avatar-wrapper">
                  <img src={contact.avatar} alt={contact.name} className="contact-avatar" />
                  <span className={`status-indicator ${contact.status}`}></span>
                </div>
                <div className="contact-info">
                  <div className="contact-header">
                    <div className="contact-name">{contact.name}</div>
                    <div className="contact-time">2:30 PM</div>
                  </div>
                  <div className="contact-last-message">{contact.lastMessage}</div>
                </div>
                {contact.unread > 0 && <div className="unread-badge">{contact.unread}</div>}
              </div>
            ))}
          </div>
        </div>

        {/* Chat Panel */}
        <div className={`chat-panel ${showMobileChat ? 'mobile-active' : ''}`}>
          {selectedContact ? (
            <>
              <div className="chat-header">
                <div className="chat-header-left">
                  <FaArrowLeft 
                    className="mobile-back-icon" 
                    onClick={handleBackToContacts} 
                  />
                  <img src={selectedContact.avatar} alt={selectedContact.name} className="chat-avatar" />
                  <div className="chat-header-info">
                    <h3>{selectedContact.name}</h3>
                    <span className={`status ${selectedContact.status}`}>
                      {getLastSeenText(selectedContact)}
                    </span>
                  </div>
                </div>
                <div className="chat-header-actions">
                  <button className="action-btn">
                    <FaPhone />
                  </button>
                  <button className="action-btn">
                    <FaVideo />
                  </button>
                  <button className="action-btn">
                    <FaEllipsisV />
                  </button>
                </div>
              </div>

              <div className="chat-body">
                {messages.map(msg => (
                  <div key={msg.id} className={`message-wrapper ${msg.sender === 'client' ? 'sent' : 'received'}`}>
                    <div className="message-bubble">
                      <p className="message-content">{msg.content}</p>
                      <span className="message-timestamp">{formatTime(msg.timestamp)}</span>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="chat-footer">
                <form onSubmit={handleSendMessage} className="message-form">
                  <input
                    ref={messageInputRef}
                    type="text"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="message-input"
                  />
                  <button 
                    type="submit" 
                    className={`send-button ${message.trim() ? 'active' : ''}`}
                    disabled={!message.trim()}
                  >
                    <FaPaperPlane />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="no-chat-selected">
              <div className="no-chat-content">
                <div className="no-chat-icon">💬</div>
                <h3>Select a conversation</h3>
                <p>Choose a contact from the sidebar to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;