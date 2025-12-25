import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../context/client/AuthContext';
import { useSocket } from '../../../context/SocketContext';
import api from '../../../services/legal/axios';
import {
  FaPaperclip,
  FaSmile,
  FaPaperPlane,
  FaSearch,
  FaEllipsisV,
  FaComments,
} from 'react-icons/fa';
import styled from 'styled-components';
import {
  GlobalChatStyles,
  ChatContainer,
  Sidebar,
  SearchContainer,
  SearchInput,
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
  AvatarContainer,
  EmptyChatState,
} from './RcsChatRoom.styles.js';

// Helper to deduplicate threads by _id
function dedupeThreads(threads) {
  const map = new Map();
  for (const t of threads) {
    map.set(t._id, t);
  }
  return Array.from(map.values());
}

// Helper for avatar
function getAvatar(user) {
  if (!user)
    return (
      <AvatarContainer>
        <span>?</span>
      </AvatarContainer>
    );
  if (user.avatarUrl) {
    return <img src={user.avatarUrl} alt="avatar" className="user-avatar" />;
  }
  const initials = (user.firstName?.[0] || '') + (user.lastName?.[0] || '');
  return <AvatarContainer>{initials}</AvatarContainer>;
}

// Typing animation (three bouncing dots)
function TypingDots() {
  return <TypingDotsStyled />;
}

// A new styled component to handle the content spacing below the navbar.
const MainWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  padding-top: 80px; /* Adjust this value to the height of your navbar */
  box-sizing: border-box; /* Ensures padding is included in the element's total height and width */
`;

const RcsChatRoom = ({ participantId }) => {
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
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);

  // ✅ Load lawyers/employees (for admin/firm: include employees too)
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoadingEmployees(true);
        // For admin/firm: fetch both lawyers and employees from their firm
        if (currentUser?.role === 'admin' || currentUser?.role === 'firm') {
          const firmId = currentUser?.firmId?._id || currentUser?.firmId;
          const [lawyersRes, employeesRes] = await Promise.all([
            api.get('/v1/lawyers').catch(() => ({ data: [] })),
            firmId
              ? api.get(`/v1/employees/by-firm/${firmId}`).catch(() => ({ data: { employees: [] } }))
              : Promise.resolve({ data: { employees: [] } }),
          ]);
          const employeesList = employeesRes.data?.employees || [];
          setEmployees([...(lawyersRes.data || []), ...employeesList]);
        } else {
          // For lawyers/employees: only fetch lawyers
          const res = await api.get('/v1/lawyers');
          setEmployees(res.data || []);
        }
      } catch (err) {
        console.error('Error fetching employees:', err);
        setEmployees([]);
      } finally {
        setLoadingEmployees(false);
      }
    };
    if (currentUser?._id) {
      fetchEmployees();
    }
  }, [currentUser?.role, currentUser?.firmId]);

  // ✅ Load chat threads and handle participantId prop
  useEffect(() => {
    if (!currentUser?._id) return;
    const fetchThreads = async () => {
      try {
        setLoadingThreads(true);
        // Use correct endpoint without user ID (backend filters by role)
        const res = await api.get('/v1/chat/threads');
        const uniqueThreads = dedupeThreads(res.data || []);
        setThreads(uniqueThreads);

        if (participantId) {
          const existingThread = uniqueThreads.find((thread) =>
            thread.participantsDetails?.some(
              (p) => p._id === participantId || p === participantId
            ) ||
            thread.participants?.some(
              (p) => p._id === participantId || p === participantId
            )
          );
          if (existingThread) {
            setSelectedThreadId(existingThread._id);
          } else {
            // Use correct parameter name: participantIds
            const newThreadRes = await api.post('/v1/chat/threads', {
              participantIds: [currentUser._id, participantId],
            });
            const newThread = {
              ...newThreadRes.data,
              participantsDetails: newThreadRes.data.participants || [],
            };
            setThreads((prev) => [...prev, newThread]);
            setSelectedThreadId(newThread._id);
          }
        } else if (uniqueThreads.length > 0) {
          setSelectedThreadId(uniqueThreads[0]._id);
        }
      } catch (err) {
        console.error('Error fetching threads:', err);
        setThreads([]);
      } finally {
        setLoadingThreads(false);
      }
    };
    fetchThreads();
  }, [currentUser, participantId]);

  // ✅ Load messages for selected thread
  useEffect(() => {
    if (!selectedThreadId) {
      setMessages([]);
      return;
    }
    const fetchMessages = async () => {
      try {
        setLoadingMessages(true);
        // Use correct endpoint for thread-based messages
        const res = await api.get(`/v1/chat/threads/${selectedThreadId}/messages`);
        setMessages(res.data || []);
      } catch (err) {
        console.error('Error fetching messages:', err);
        setMessages([]);
      } finally {
        setLoadingMessages(false);
      }
    };
    fetchMessages();
  }, [selectedThreadId]);

  // ✅ Socket: receive new messages and typing notifications
  useEffect(() => {
    if (!socket || !selectedThreadId) return;
    
    // Join the thread when selected
    socket.emit('join-thread', { threadId: selectedThreadId });
    
    const handleNewMessage = (msg) => {
      if (msg.thread_id === selectedThreadId || msg.threadId === selectedThreadId) {
        setMessages((prev) => {
          // Avoid duplicates
          const exists = prev.some((m) => m._id === msg._id);
          return exists ? prev : [...prev, msg];
        });
      }
    };
    
    const handleThreadHistory = (history) => {
      if (Array.isArray(history)) {
        setMessages(history);
      }
    };
    
    const handleTyping = (data) => {
      if (
        (data.threadId === selectedThreadId || data.thread_id === selectedThreadId) &&
        data.userId !== currentUser._id
      ) {
        setOtherTyping(true);
        setTimeout(() => setOtherTyping(false), 3000);
      }
    };
    
    socket.on('message:receive', handleNewMessage);
    socket.on('thread:history', handleThreadHistory);
    socket.on('user:typing', handleTyping);
    
    return () => {
      socket.emit('leave-thread', { threadId: selectedThreadId });
      socket.off('message:receive', handleNewMessage);
      socket.off('thread:history', handleThreadHistory);
      socket.off('user:typing', handleTyping);
    };
  }, [socket, selectedThreadId, currentUser]);

  // ✅ Send typing event
  useEffect(() => {
    if (!socket || !selectedThreadId || !input.trim()) return;
    const timeout = setTimeout(() => {
      socket.emit('user:typing', {
        threadId: selectedThreadId,
      });
    }, 500);
    return () => clearTimeout(timeout);
  }, [input, socket, selectedThreadId]);

  // Helper to find the chat partner
  const findChatPartner = (thread) => {
    if (!thread || !currentUser?._id) return null;
    
    // Check participantsDetails (populated)
    if (thread.participantsDetails && Array.isArray(thread.participantsDetails)) {
      const partner = thread.participantsDetails.find(
        (p) => String(p._id || p) !== String(currentUser._id)
      );
      if (partner) return partner;
    }
    
    // Fallback to participants (may be ObjectIds or populated)
    if (thread.participants && Array.isArray(thread.participants)) {
      const partner = thread.participants.find(
        (p) => {
          const pId = p._id || p;
          return String(pId) !== String(currentUser._id);
        }
      );
      // If it's an ObjectId, we need to find it in employees list
      if (partner && typeof partner === 'object' && partner.firstName) {
        return partner;
      }
      // If it's just an ID, find in employees/threads
      if (partner) {
        return employees.find((e) => String(e._id) === String(partner)) || partner;
      }
    }
    
    return null;
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || !selectedThreadId) return;

    const newMessage = {
      sender_id: currentUser._id,
      thread_id: selectedThreadId,
      message_text: input,
      sent_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput('');

    try {
      // Use correct endpoint for sending messages
      const res = await api.post('/v1/chat/send', {
        thread_id: selectedThreadId,
        message_text: input,
        message_type: 'text',
      });
      // Emit socket event for real-time updates (correct event name)
      if (socket) {
        socket.emit('message:send', {
          threadId: selectedThreadId,
          messageText: input,
          messageType: 'text',
        });
      }
      // The socket will handle the message:receive event to update UI
      // But we can also add the message directly if needed
      const sentMessage = res.data?.data || {
        ...newMessage,
        _id: res.data?._id || Date.now().toString(),
      };
      setMessages((prev) => {
        // Avoid duplicates
        const exists = prev.some((m) => m._id === sentMessage._id);
        return exists ? prev : [...prev, sentMessage];
      });
    } catch (err) {
      console.error('Error sending message:', err);
      // Revert optimistic update on error
      setMessages((prev) => prev.slice(0, -1));
      setInput(newMessage.message_text);
    }
  };

  const startNewChat = async (employee) => {
    const existingThread = threads.find((thread) =>
      thread.participantsDetails?.some(
        (p) => p._id === employee._id || p === employee._id
      ) ||
      thread.participants?.some(
        (p) => p._id === employee._id || p === employee._id
      )
    );
    if (existingThread) {
      setSelectedThreadId(existingThread._id);
      return;
    }
    try {
      // Use correct parameter name: participantIds
      const newThreadRes = await api.post('/v1/chat/threads', {
        participantIds: [currentUser._id, employee._id],
      });
      const newThread = {
        ...newThreadRes.data,
        participantsDetails: newThreadRes.data.participants || [],
      };
      setThreads((prev) => [...prev, newThread]);
      setSelectedThreadId(newThread._id);
    } catch (err) {
      console.error('Error creating new thread:', err);
    }
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const selectedThread = threads.find((t) => t._id === selectedThreadId);
  const chatPartner = selectedThread ? findChatPartner(selectedThread) : null;

  const combinedList = [
    ...threads,
    ...employees.filter((emp) => {
      // Check if employee is already in any thread
      return !threads.some((t) => {
        const participants = t.participantsDetails || t.participants || [];
        return participants.some(
          (p) => String(p._id || p) === String(emp._id)
        );
      });
    }),
  ];
  const filteredList = combinedList.filter((item) => {
    const name =
      item.firstName ||
      findChatPartner(item)?.firstName ||
      '';
    return name?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const StatusMessage = styled.div`
    padding: 1rem;
    text-align: center;
    color: #888;
  `;

  return (
    <MainWrapper>
      <GlobalChatStyles />
      <ChatContainer>
        {/* Sidebar */}
        <Sidebar>
          <SearchContainer>
            <FaSearch className="search-icon" />
            <SearchInput
              type="text"
              placeholder="Search chats or contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
          <div className="threads-list" style={{ flex: 1, overflowY: 'auto' }}>
            {loadingThreads || loadingEmployees ? (
              <StatusMessage>Loading...</StatusMessage>
            ) : filteredList.length === 0 ? (
              <StatusMessage>No matching chats or contacts.</StatusMessage>
            ) : (
              filteredList.map((item) => {
                const isThread = !!item.participants;
                const other = isThread ? findChatPartner(item) : item;
                const isActive = isThread && selectedThreadId === item._id;

                if (!other) return null;

                return (
                  <ThreadItem
                    key={item._id}
                    onClick={() =>
                      isThread
                        ? setSelectedThreadId(item._id)
                        : startNewChat(item)
                    }
                    active={isActive}
                  >
                    {getAvatar(other)}
                    <ThreadMeta>
                      <ThreadName>
                        {other.firstName} {other.lastName}
                      </ThreadName>
                      <span className="last-message-preview">
                        {item.lastMessage?.text
                          ? `${item.lastMessage.sender === currentUser._id ? 'You: ' : ''}${item.lastMessage.text}`
                          : 'Start the conversation!'}
                      </span>
                    </ThreadMeta>
                    <OnlineStatus isOnline={other.isOnline} />
                  </ThreadItem>
                );
              })
            )}
          </div>
        </Sidebar>

        {/* Chat Window */}
        <MainChat>
          {selectedThreadId ? (
            <>
              <ChatHeader>
                <ChatHeaderDetails>
                  {getAvatar(chatPartner)}
                  <span>
                    {chatPartner?.firstName || ''} {chatPartner?.lastName || ''}
                  </span>
                </ChatHeaderDetails>
                <ChatHeaderActions>
                  <IconButton title="More options">
                    <FaEllipsisV />
                  </IconButton>
                </ChatHeaderActions>
              </ChatHeader>

              <MessagesList>
                {loadingMessages ? (
                  <StatusMessage>Loading messages...</StatusMessage>
                ) : messages.length === 0 && selectedThreadId ? (
                  <EmptyChatState>
                    <p>
                      This is the beginning of your chat with{' '}
                      {chatPartner?.firstName || 'this contact'}.
                    </p>
                  </EmptyChatState>
                ) : (
                  messages.map((msg, idx) => {
                    const senderId = msg.sender_id?._id || msg.sender_id;
                    const isMe = String(senderId) === String(currentUser?._id);
                    return (
                      <MessageBubble key={msg._id || idx} isMine={isMe}>
                        <MessageContent isMine={isMe}>
                          <span>{msg.message_text || msg.messageText}</span>
                          <MessageTimestamp isMine={isMe}>
                            {msg.sent_at
                              ? new Date(msg.sent_at).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : ''}
                          </MessageTimestamp>
                        </MessageContent>
                      </MessageBubble>
                    );
                  })
                )}
                {otherTyping && (
                  <TypingIndicator>
                    <TypingDots />
                    &nbsp;{chatPartner?.firstName || 'Someone'} is typing...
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
            </>
          ) : (
            <EmptyChatState>
              <FaComments
                size={80}
                style={{ color: '#ccc', marginBottom: '1rem' }}
              />
              <p>Select a contact to start a conversation.</p>
            </EmptyChatState>
          )}
        </MainChat>
      </ChatContainer>
    </MainWrapper>
  );
};

export default RcsChatRoom;
