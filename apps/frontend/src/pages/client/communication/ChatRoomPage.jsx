import React, { useEffect, useRef, useState } from 'react';
import { FiClock, FiInfo, FiPaperclip, FiPhone, FiSend } from 'react-icons/fi';
import { useNavigate, useParams } from 'react-router-dom';
import { useUserProfile } from '../../../context/client/UserProfileContext';
import { useSocket } from '../../../context/SocketContext';
import '../../../styles/pages/chatroom.css';

const ChatRoom = () => {
  const { lawyerId } = useParams();
  const { userProfile } = useUserProfile();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [lawyer, setLawyer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
console.log(userProfile._id); // "client123"

  const { socket, isConnected } = useSocket();

  // Connect to socket and listen for messages
useEffect(() => {
  if (!userProfile?._id || !lawyerId || !isConnected) return;

  socket.on("connect", () => {
    console.log("🔌 Connected to socket:", socket.id);
  });

  socket.emit("joinRoom", {
    userId: userProfile._id,
    lawyerId,
  });

  const handleReceiveMessage = (data) => {
    console.log("📥 Message received:", data);
    setMessages((prev) => [...prev, data]);
  };

  socket.on("receiveMessage", handleReceiveMessage);

  return () => {
    socket.off("receiveMessage", handleReceiveMessage);
    // Do not disconnect the socket here, let the provider manage it
  };
}, [lawyerId, userProfile?._id, isConnected]);


useEffect(() => {
  console.log("🔥 userProfile:", userProfile);
  console.log("🔥 userProfile._id:", userProfile?._id);
  console.log("🔥 lawyerId from URL:", lawyerId);
}, [userProfile, lawyerId]);


useEffect(() => {
  console.log("🧪 Final userProfile in useEffect:", userProfile);
}, [userProfile]);



  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Simulate lawyer info + chat history
  useEffect(() => {
    const fetchLawyerAndChatHistory = async () => {
      try {
        setTimeout(() => {
          const mockLawyer = {
            id: lawyerId,
            name: 'Jane Doe',
            title: 'Senior Attorney',
            specialty: 'Corporate Law',
            avatar: '/assets/images/lawyer-avatar.jpg',
            bio: 'Experienced corporate lawyer with 15 years of practice.',
            online: true,
            lastActive: new Date().toISOString(),
          };
          setLawyer(mockLawyer);
          setIsLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching lawyer data:', error);
        setIsLoading(false);
      }
    };

    fetchLawyerAndChatHistory();
  }, [lawyerId]);

  // Handle sending message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMessage = {
      id: Date.now(),
      senderId: userProfile._id,
      receiverId: lawyerId,
      content: inputMessage,
      type: 'text',
      timestamp: new Date().toISOString(),
    };

    if (isConnected) {
      socket.emit('sendMessage', newMessage);
    }

    setMessages(prev => [...prev, {
      ...newMessage,
      sender: 'client',
    }]);

    setInputMessage('');
  };

  // Trigger hidden file input
  const triggerFileUpload = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  // Handle file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("file", file);

    try {
      // Replace with your API logic
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      socket.emit("sendMessage", {
        senderId: userProfile._id,
        receiverId: lawyerId,
        content: result.fileUrl,
        type: "file",
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.error("Upload error:", err);
    }
  };

  const initiateVoiceCall = () => {
    setActiveTab('voice');
  };

  const formatTime = timestamp => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return (
      <div className="chat-loading">
        <div className="spinner-large"></div>
        <p>Loading conversation...</p>
      </div>
    );
  }

  return (
    <div className="chat-room-container">
      <div className="chat-sidebar">
        <div className="lawyer-profile-compact">
          <div className="lawyer-avatar">
            <img src={lawyer.avatar || '/assets/images/default-avatar.png'} alt={lawyer.name} />
            <span className={`status-indicator ${lawyer.online ? 'online' : 'offline'}`}></span>
          </div>
          <div className="lawyer-info">
            <h3>{lawyer.name}</h3>
            <p>{lawyer.title}</p>
            <p className="lawyer-specialty">{lawyer.specialty}</p>
          </div>
        </div>

        <div className="communication-options">
          <button className={`comm-option ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}>
            <span className="option-icon">💬</span><span>Chat</span>
          </button>
          <button className={`comm-option ${activeTab === 'voice' ? 'active' : ''}`} onClick={initiateVoiceCall}>
            <span className="option-icon"><FiPhone /></span><span>Voice Call</span>
          </button>
          <button className={`comm-option ${activeTab === 'info' ? 'active' : ''}`} onClick={() => setActiveTab('info')}>
            <span className="option-icon"><FiInfo /></span><span>Information</span>
          </button>
        </div>

        <div className="upcoming-appointments">
          <h4>Upcoming Appointments</h4>
          <div className="appointment-item">
            <div className="appointment-icon"><FiClock /></div>
            <div className="appointment-details">
              <p className="appointment-date">May 15, 2025</p>
              <p className="appointment-time">10:00 AM - 11:00 AM</p>
            </div>
          </div>
        </div>
      </div>

      <div className="chat-main">
        {activeTab === 'chat' && (
          <>
            <div className="messages-container">
              {messages.map(msg => (
                <div key={msg.id} className={`message ${msg.sender === 'client' ? 'sent' : 'received'}`}>
                  <div className="message-content">
                    <p>{msg.content}</p>
                    <span className="message-time">{formatTime(msg.timestamp)}</span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form className="message-form" onSubmit={handleSendMessage}>
              <button type="button" className="attachment-btn" onClick={triggerFileUpload}>
                <FiPaperclip />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
              <input
                type="text"
                value={inputMessage}
                onChange={e => setInputMessage(e.target.value)}
                placeholder="Type your message..."
                className="message-input"
              />
              <button type="submit" className="send-btn" disabled={!inputMessage.trim()}>
                <FiSend />
              </button>
            </form>
          </>
        )}

        {activeTab === 'voice' && (
          <div className="voice-call-container">
            <div className="voice-call-content">
              <div className="call-avatar">
                <img src={lawyer.avatar || '/assets/images/default-avatar.png'} alt={lawyer.name} />
              </div>
              <h3>{lawyer.name}</h3>
              <p className="call-status">Voice Call</p>
              <p className="call-timer">00:00</p>
              <div className="call-controls">
                <button className="control-btn mute">Mute</button>
                <button className="control-btn speaker">Speaker</button>
                <button className="control-btn end-call" onClick={() => setActiveTab('chat')}>
                  End Call
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'info' && (
          <div className="info-container">
            <h3>Lawyer Information</h3>
            <div className="info-content">
              <p><strong>Name:</strong> {lawyer.name}</p>
              <p><strong>Title:</strong> {lawyer.title}</p>
              <p><strong>Specialty:</strong> {lawyer.specialty}</p>
              <p><strong>Bio:</strong> {lawyer.bio}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatRoom;
