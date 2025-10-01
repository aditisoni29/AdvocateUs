// src/pages/attorney/NotificationsPage.jsx
import React, { useEffect, useState } from 'react';
import { 
  FaBell, 
  FaCheck, 
  FaClock, 
  FaExclamationTriangle, 
  FaUsers, 
  FaFilter,
  FaCheckCircle,
  FaTimesCircle,
  FaInfoCircle,
  FaChevronLeft
} from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { useAuth } from '../../context/client/AuthContext';
import { useSocket } from '../../context/SocketContext';

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

// Styled Components
const NotificationsContainer = styled.div`
  padding: 2rem 2.5rem;
  max-width: 1200px;
  margin: 0 auto;
  min-height: calc(100vh - 80px);
  background-color: #f8fafc;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const BackButton = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #64748b;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s ease;

  &:hover {
    color: var(--primary);
  }
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: center;
`;

const FilterButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  color: #64748b;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--primary);
    color: var(--primary);
  }

  &.active {
    background: var(--primary);
    color: white;
    border-color: var(--primary);
  }
`;

const MarkAllButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #5b47d6;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const StatsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  border: 1px solid #e2e8f0;
  animation: ${fadeInUp} 0.5s ease forwards;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: ${props => props.color || 'var(--primary)'};
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  color: #64748b;
  font-weight: 500;
`;

const NotificationsGrid = styled.div`
  display: grid;
  gap: 1rem;
`;

const NotificationCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  animation: ${fadeInUp} 0.5s ease forwards;
  position: relative;
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    transform: translateY(-2px);
  }

  &.unread {
    border-left: 4px solid var(--primary);
    background: #fafbff;
  }

  &.urgent {
    border-left: 4px solid #ef4444;
    background: #fef2f2;
  }
`;

const NotificationHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
  gap: 1rem;
`;

const NotificationTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const NotificationMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.85rem;
  color: #64748b;
`;

const NotificationMessage = styled.p`
  color: #4b5563;
  margin: 0 0 1rem 0;
  line-height: 1.6;
`;

const NotificationActions = styled.div`
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
`;

const ActionButton = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
  border: none;

  &.accept {
    background: #22c55e;
    color: white;
    &:hover { background: #16a34a; }
  }

  &.reject {
    background: #ef4444;
    color: white;
    &:hover { background: #dc2626; }
  }

  &.mark-read {
    background: #f8fafc;
    color: #64748b;
    border: 1px solid #e2e8f0;
    &:hover { 
      background: #f1f5f9;
      color: #475569;
    }
  }
`;

const Badge = styled.span`
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  &.urgent {
    background: #fef2f2;
    color: #ef4444;
    border: 1px solid #fecaca;
  }

  &.pending {
    background: #fef3c7;
    color: #d97706;
    border: 1px solid #fde68a;
  }

  &.accepted {
    background: #dcfce7;
    color: #16a34a;
    border: 1px solid #bbf7d0;
  }

  &.rejected {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #64748b;

  svg {
    font-size: 4rem;
    margin-bottom: 1rem;
    opacity: 0.3;
  }

  h3 {
    font-size: 1.25rem;
    margin-bottom: 0.5rem;
    color: #475569;
  }

  p {
    font-size: 1rem;
    margin: 0;
  }
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  
  &::after {
    content: '';
    width: 2rem;
    height: 2rem;
    border: 2px solid #e2e8f0;
    border-top: 2px solid var(--primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const NotificationsPage = () => {
  const { currentUser } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, urgent, invites, reminders
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch notifications
  useEffect(() => {
    if (!currentUser?._id) return;
    
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('authToken') || localStorage.getItem('token');
        
        // Fetch different types of notifications
        const [inviteRes, reminderRes, generalRes] = await Promise.all([
          fetch(`http://localhost:5001/api/v1/lawyers/${currentUser._id}/invite-notifications`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`http://localhost:5001/api/v1/lawyers/${currentUser._id}/notifications`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`http://localhost:5001/api/v1/lawyers/${currentUser._id}/notifications?type=general`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }).catch(() => ({ json: () => [] })) // Fallback if endpoint doesn't exist
        ]);

        const invites = await inviteRes.json();
        const reminders = await reminderRes.json();
        const general = await generalRes.json();

        // Combine and sort by date
        const allNotifications = [
          ...(Array.isArray(invites) ? invites : []),
          ...(Array.isArray(reminders) ? reminders.filter(n => n.type === 'reminder') : []),
          ...(Array.isArray(general) ? general : [])
        ].sort((a, b) => new Date(b.sentAt || b.createdAt) - new Date(a.sentAt || a.createdAt));

        setNotifications(allNotifications);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [currentUser?._id]);

  // Real-time updates
  useEffect(() => {
    if (!socket || !currentUser?._id) return;

    const handleNewNotification = (notification) => {
      setNotifications(prev => [notification, ...prev]);
    };

    socket.on('newInviteNotification', handleNewNotification);
    socket.on('calendar:reminder', handleNewNotification);

    return () => {
      socket.off('newInviteNotification', handleNewNotification);
      socket.off('calendar:reminder', handleNewNotification);
    };
  }, [socket, currentUser?._id]);

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    switch (filter) {
      case 'unread':
        return notification.status === 'pending' || !notification.status;
      case 'urgent':
        return notification.isUrgent;
      case 'invites':
        return notification.type === 'invite';
      case 'reminders':
        return notification.type === 'reminder';
      default:
        return true;
    }
  });

  // Handle notification actions
  const handleNotificationAction = async (notificationId, action) => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('authToken') || localStorage.getItem('token');
      
      if (action === 'mark-read') {
        // Mark as read
        await fetch(`http://localhost:5001/api/v1/lawyers/notifications/${notificationId}/read`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } else {
        // Accept/Reject invite
        await fetch(`http://localhost:5001/api/v1/lawyers/notifications/${notificationId}/respond`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ response: action })
        });
      }

      // Update local state
      setNotifications(prev => 
        prev.map(n => 
          n._id === notificationId 
            ? { ...n, status: action === 'mark-read' ? 'read' : action }
            : n
        )
      );
    } catch (error) {
      console.error('Error updating notification:', error);
    } finally {
      setActionLoading(false);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    setActionLoading(true);
    try {
      const unreadIds = notifications
        .filter(n => n.status === 'pending' || !n.status)
        .map(n => n._id);

      if (unreadIds.length === 0) return;

      const token = localStorage.getItem('authToken') || localStorage.getItem('token');
      await fetch(`http://localhost:5001/api/v1/lawyers/notifications/mark-all-read`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ids: unreadIds })
      });

      setNotifications(prev => 
        prev.map(n => ({ ...n, status: 'read' }))
      );
    } catch (error) {
      console.error('Error marking all as read:', error);
    } finally {
      setActionLoading(false);
    }
  };

  // Calculate stats
  const stats = {
    total: notifications.length,
    unread: notifications.filter(n => n.status === 'pending' || !n.status).length,
    urgent: notifications.filter(n => n.isUrgent).length,
    invites: notifications.filter(n => n.type === 'invite').length
  };

  const getNotificationIcon = (notification) => {
    switch (notification.type) {
      case 'invite':
        return <FaUsers />;
      case 'reminder':
        return <FaClock />;
      default:
        return <FaBell />;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'accepted':
        return <FaCheckCircle color="#22c55e" />;
      case 'rejected':
        return <FaTimesCircle color="#ef4444" />;
      case 'read':
        return <FaInfoCircle color="#64748b" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <NotificationsContainer>
        <LoadingSpinner />
      </NotificationsContainer>
    );
  }

  return (
    <NotificationsContainer>
      <Header>
        <HeaderLeft>
          <BackButton to="/attorney-dashboard">
            <FaChevronLeft />
            Back to Dashboard
          </BackButton>
          <Title>
            <FaBell />
            Notifications
          </Title>
        </HeaderLeft>
        <HeaderActions>
          <FilterButton 
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            <FaFilter />
            All
          </FilterButton>
          <FilterButton 
            className={filter === 'unread' ? 'active' : ''}
            onClick={() => setFilter('unread')}
          >
            Unread ({stats.unread})
          </FilterButton>
          <FilterButton 
            className={filter === 'urgent' ? 'active' : ''}
            onClick={() => setFilter('urgent')}
          >
            <FaExclamationTriangle />
            Urgent
          </FilterButton>
          <MarkAllButton 
            onClick={markAllAsRead}
            disabled={actionLoading || stats.unread === 0}
          >
            <FaCheck />
            Mark All Read
          </MarkAllButton>
        </HeaderActions>
      </Header>

      <StatsRow>
        <StatCard>
          <StatNumber color="var(--primary)">{stats.total}</StatNumber>
          <StatLabel>Total Notifications</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber color="#f59e0b">{stats.unread}</StatNumber>
          <StatLabel>Unread</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber color="#ef4444">{stats.urgent}</StatNumber>
          <StatLabel>Urgent</StatLabel>
        </StatCard>
        <StatCard>
          <StatNumber color="#22c55e">{stats.invites}</StatNumber>
          <StatLabel>Invitations</StatLabel>
        </StatCard>
      </StatsRow>

      <NotificationsGrid>
        {filteredNotifications.length === 0 ? (
          <EmptyState>
            <FaBell />
            <h3>No notifications found</h3>
            <p>
              {filter === 'all' 
                ? "You're all caught up! No notifications to show."
                : `No ${filter} notifications found.`
              }
            </p>
          </EmptyState>
        ) : (
          filteredNotifications.map(notification => (
            <NotificationCard
              key={notification._id}
              className={`
                ${notification.status === 'pending' || !notification.status ? 'unread' : ''}
                ${notification.isUrgent ? 'urgent' : ''}
              `}
            >
              <NotificationHeader>
                <NotificationTitle>
                  {getNotificationIcon(notification)}
                  {notification.title}
                  {getStatusIcon(notification.status)}
                </NotificationTitle>
                <NotificationMeta>
                  {notification.isUrgent && (
                    <Badge className="urgent">
                      <FaExclamationTriangle />
                      Urgent
                    </Badge>
                  )}
                  <Badge className={notification.status || 'pending'}>
                    {notification.status || 'pending'}
                  </Badge>
                  <span>
                    {new Date(notification.sentAt || notification.createdAt).toLocaleString()}
                  </span>
                </NotificationMeta>
              </NotificationHeader>

              <NotificationMessage>
                {notification.message}
              </NotificationMessage>

              {(notification.status === 'pending' || !notification.status) && (
                <NotificationActions>
                  {notification.type === 'invite' ? (
                    <>
                      <ActionButton
                        className="accept"
                        onClick={() => handleNotificationAction(notification._id, 'accepted')}
                        disabled={actionLoading}
                      >
                        <FaCheck />
                        Accept
                      </ActionButton>
                      <ActionButton
                        className="reject"
                        onClick={() => handleNotificationAction(notification._id, 'rejected')}
                        disabled={actionLoading}
                      >
                        <FaTimesCircle />
                        Reject
                      </ActionButton>
                    </>
                  ) : (
                    <ActionButton
                      className="mark-read"
                      onClick={() => handleNotificationAction(notification._id, 'mark-read')}
                      disabled={actionLoading}
                    >
                      <FaCheck />
                      Mark as Read
                    </ActionButton>
                  )}
                </NotificationActions>
              )}
            </NotificationCard>
          ))
        )}
      </NotificationsGrid>
    </NotificationsContainer>
  );
};

export default NotificationsPage;