import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../context/client/AuthContext';
import { useSocket } from '../../../context/SocketContext';
import api from '../../../services/legal/axios';
import {
  FaPaperclip,
  FaSmile,
  FaPaperPlane,
  FaSearch,
  FaEllipsisV
} from 'react-icons/fa';
import Modal from './Modal';
import {
  ChatContainer,
  Sidebar,
  SearchContainer,
  SearchInput,
  SidebarSection,
  ThreadItem,
  ThreadMeta,
  ThreadName,
  OnlineStatus,
  MainChat,
  ChatHeader,
  ChatHeaderDetails,
  ChatHeaderActions,
  MessagesList,
  MessageBubble,
  MessageContent,
  MessageTimestamp,
  InputBar,
  IconButton,
  SendButton,
  TypingIndicator,
  TypingDotsStyled,
  AvatarContainer
} from './RcsChatRoom.styles.js';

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
  if (!user) return <AvatarContainer initials="?" />;
  if (user.avatarUrl) {
    return <img src={user.avatarUrl} alt="avatar" className="user-avatar" />;
  }
  const initials = (user.firstName?.[0] || '') + (user.lastName?.[0] || '');
  return <AvatarContainer initials={initials}>{initials}</AvatarContainer>;
}

// Typing animation (three bouncing dots)
function TypingDots() {
  return <TypingDotsStyled />;
}

const RcsChatRoom = ({ onClose, participantId }) => {
  const { currentUser } = useAuth();
  const { socket } = useSocket();
  const [threads, setThreads] = useState([]);
  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [employees, setEmployees] = useState([]);
  const messagesEndRef = useRef(null);

  // ✅ Load lawyers/employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoadingEmployees(true);
        const res = await api.get('/v1/lawyers'); // or /v1/employees depending on your backend
        setEmployees(res.data);
      } catch (err) {
        console.error('Error fetching employees:', err);
      } finally {
        setLoadingEmployees(false);
      }
    };
    fetchEmployees();
  }, []);

  // ✅ Load chat threads
  useEffect(() => {
    if (!currentUser?._id) return;
    const fetchThreads = async () => {
      try {
        setLoadingThreads(true);
        const res = await api.get(`/v1/chat/threads/${currentUser._id}`);
        const uniqueThreads = dedupeThreads(res.data);
        setThreads(uniqueThreads);
        if (uniqueThreads.length > 0 && !selectedThreadId) {
          setSelectedThreadId(uniqueThreads[0]._id);
        }
      } catch (err) {
        console.error('Error fetching threads:', err);
      } finally {
        setLoadingThreads(false);
      }
    };
    fetchThreads();
  }, [currentUser, selectedThreadId]);

  // ✅ Load messages for selected thread
  useEffect(() => {
    if (!selectedThreadId) {
      setMessages([]);
      return;
    }
    const fetchMessages = async () => {
      try {
        setLoadingMessages(true);
        const res = await api.get(`/v1/messages/${selectedThreadId}`);
        setMessages(res.data);
      } catch (err) {
        console.error('Error fetching messages:', err);
      } finally {
        setLoadingMessages(false);
      }
    };
    fetchMessages();
  }, [selectedThreadId]);

  // ✅ Socket: receive new messages
  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = (msg) => {
      if (msg.thread_id === selectedThreadId) {
        setMessages((prev) => [...prev, msg]);
      }
    };
    socket.on('newMessage', handleNewMessage);
    return () => {
      socket.off('newMessage', handleNewMessage);
    };
  }, [socket, selectedThreadId]);

  // Helper to find the chat partner
  const findChatPartner = (thread) => {
    return thread.participantsDetails?.find((p) => p._id !== currentUser._id);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !selectedThreadId) return;

    const newMessage = {
      sender_id: currentUser._id,
      thread_id: selectedThreadId,
      message_text: input,
      sent_at: new Date().toISOString()
    };

    // Optimistically add message to UI for instant feedback
    setMessages((prev) => [...prev, newMessage]);
    setInput('');

    try {
      // Send to backend and get the validated message back
      const res = await api.post('/v1/messages', newMessage);
      // Notify other users via socket
      socket.emit('sendMessage', res.data);
    } catch (err) {
      console.error('Error sending message:', err);
      // Optional: Add logic to revert optimistic update on error
    }
  };

  // ✅ Function to handle starting a new chat or selecting an existing one
  const startNewChat = async (employee) => {
    // Check if a thread with this employee already exists
    const existingThread = threads.find(thread => 
      thread.participantsDetails.some(p => p._id === employee._id)
    );
    if (existingThread) {
      setSelectedThreadId(existingThread._id);
      return;
    }

    // Create a new thread
    try {
      const newThreadRes = await api.post('/v1/chat/threads', { 
        participants: [currentUser._id, employee._id] 
      });
      const newThread = newThreadRes.data;
      setThreads(prev => [...prev, newThread]);
      setSelectedThreadId(newThread._id);
    } catch (err) {
      console.error('Error creating new thread:', err);
    }
  };
  
  // Scroll to the bottom of the chat window on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const selectedThread = threads.find((t) => t._id === selectedThreadId);
  const chatPartner = selectedThread ? findChatPartner(selectedThread) : null;

  return (
    <Modal isOpen={true} onClose={onClose}>
      <ChatContainer>
        {/* Sidebar */}
        {!participantId && (
          <Sidebar>
            <SearchContainer>
              <FaSearch className="search-icon" />
              <SearchInput type="text" placeholder="Search..." />
            </SearchContainer>
            
            {/* Online Employees Section */}
            <SidebarSection>Online Employees</SidebarSection>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {loadingEmployees ? (
                <div style={{ padding: '16px', color: '#888' }}>Loading employees...</div>
              ) : employees.length === 0 ? (
                <div style={{ padding: '16px', color: '#888' }}>No employees online.</div>
              ) : (
                employees.map((employee) => (
                  <ThreadItem
                    key={employee._id}
                    onClick={() => startNewChat(employee)}
                  >
                    {getAvatar(employee)}
                    <ThreadMeta>
                      <ThreadName>{employee.firstName} {employee.lastName}</ThreadName>
                      <OnlineStatus isOnline={employee.isOnline} />
                    </ThreadMeta>
                  </ThreadItem>
                ))
              )}
            </div>

            {/* Active Chats Section */}
            <SidebarSection>Active Chats</SidebarSection>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {loadingThreads ? (
                <div style={{ padding: '16px', color: '#888' }}>Loading chats...</div>
              ) : threads.length === 0 ? (
                <div style={{ padding: '16px', color: '#888' }}>No active chats.</div>
              ) : (
                threads.map((thread) => {
                  const other = findChatPartner(thread);
                  const otherName = other ? `${other.firstName} ${other.lastName}` : 'Unknown';
                  return (
                    <ThreadItem
                      key={thread._id}
                      onClick={() => setSelectedThreadId(thread._id)}
                      active={selectedThreadId === thread._id}
                    >
                      {getAvatar(other)}
                      <ThreadMeta>
                        <ThreadName>{otherName}</ThreadName>
                        <span className="thread-id-suffix">({thread._id.slice(-4)})</span>
                      </ThreadMeta>
                    </ThreadItem>
                  );
                })
              )}
            </div>
          </Sidebar>
        )}

        {/* Chat Window */}
        <MainChat>
          <ChatHeader>
            <ChatHeaderDetails>
              {chatPartner ? (
                <>
                  {getAvatar(chatPartner)}
                  <span>{chatPartner.firstName} {chatPartner.lastName}</span>
                </>
              ) : (
                <span>Select a chat to begin</span>
              )}
            </ChatHeaderDetails>
            <ChatHeaderActions>
              <IconButton title="More options">
                <FaEllipsisV />
              </IconButton>
            </ChatHeaderActions>
          </ChatHeader>

          <MessagesList>
            {loadingMessages ? (
              <div style={{ padding: '16px', color: '#888', textAlign: 'center' }}>Loading messages...</div>
            ) : messages.length === 0 && selectedThreadId ? (
              <div style={{ padding: '16px', color: '#888', textAlign: 'center' }}>Start the conversation!</div>
            ) : (
              messages.map((msg, idx) => {
                const isMe = msg.sender_id === currentUser?._id;
                const sender = isMe ? currentUser : chatPartner;
                return (
                  <MessageBubble key={idx} isMine={isMe}>
                    {!isMe && getAvatar(sender)}
                    <MessageContent isMine={isMe}>
                      <span className="sender-name">{sender?.firstName} {sender?.lastName}</span>
                      <span>{msg.message_text}</span>
                      <MessageTimestamp isMine={isMe}>
                        {msg.sent_at ? new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </MessageTimestamp>
                    </MessageContent>
                    {isMe && getAvatar(sender)}
                  </MessageBubble>
                );
              })
            )}
            {otherTyping && (
              <TypingIndicator>
                <TypingDots />
                &nbsp;Someone is typing...
              </TypingIndicator>
            )}
            <div ref={messagesEndRef} />
          </MessagesList>

          <InputBar onSubmit={handleSend}>
            <IconButton type="button" title="Emoji">
              <FaSmile />
            </IconButton>
            <IconButton type="button" title="Attach File">
              <FaPaperclip />
            </IconButton>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              disabled={!selectedThreadId}
            />
            <SendButton
              type="submit"
              disabled={!selectedThreadId || !input.trim()}
            >
              <FaPaperPlane />
            </SendButton>
          </InputBar>
        </MainChat>
      </ChatContainer>
    </Modal>
  );
};

export default RcsChatRoom;