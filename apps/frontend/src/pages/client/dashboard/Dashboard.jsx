import React, { useEffect, useState } from 'react';
import {
  FaBell,
  FaCalendarCheck,
  FaClock,
  FaComments,
  FaFileContract,
  FaGavel,
  FaMoneyBillWave,
  FaUserCircle,
  FaPlus,
  FaSearch,
  FaBook,
  FaCog
} from 'react-icons/fa';
import ReactModal from 'react-modal';
import { Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '../../../context/client/AuthContext';
import api from '../../../services/legal/axios';
import '../../../styles/pages/dashboard.css';

const Dashboard = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const [upcomingAppointments, setUpcomingAppointments] = useState([
    {
      id: 1,
      lawyer: 'John Doe',
      specialty: 'Family Law',
      date: '2025-05-10',
      time: '10:00 AM',
      status: 'confirmed',
    },
    {
      id: 2,
      lawyer: 'Jane Smith',
      specialty: 'Corporate Law',
      date: '2025-05-15',
      time: '2:30 PM',
      status: 'pending',
    },
  ]);

  const [activeCases, setActiveCases] = useState([
    {
      id: 101,
      title: 'Divorce Settlement',
      lawyer: 'John Doe',
      caseNumber: 'FL-2025-04789',
      nextHearing: '2025-05-20',
      status: 'In Progress',
    },
    {
      id: 102,
      title: 'Contract Dispute',
      lawyer: 'Jane Smith',
      caseNumber: 'CD-2025-03125',
      nextHearing: '2025-06-05',
      status: 'Document Collection',
    },
  ]);

  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationsError, setNotificationsError] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [lawyerId, setLawyerId] = useState(null);

  // Add loading state for UI consistency
  const [isInitializing, setIsInitializing] = useState(true);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);
      setNotificationsError(null);
      const response = await api.get('/notifications');
      setNotifications(response.data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setNotificationsError('Failed to load notifications');
    } finally {
      setNotificationsLoading(false);
    }
  };

  // Fetch notifications on component mount
  useEffect(() => {
    fetchNotifications();
  }, []);

  // Function to find the lawyer ID for this client
  const findLawyerId = async () => {
    try {
      if (!currentUser?.email) {
        console.log('❌ No current user email available');
        return;
      }

      console.log('🔍 Finding lawyer for client email:', currentUser.email);
      
      // First, find the client document to get the associated lawyer
      const clientResponse = await api.get(`/clients?email=${currentUser.email}`);
      
      if (clientResponse.data && clientResponse.data.length > 0) {
        const client = clientResponse.data[0];
        console.log('✅ Found client:', client._id, client.name, client.email);
        
        if (client.associated_lawyers && client.associated_lawyers.length > 0) {
          const lawyerId = client.associated_lawyers[0];
          console.log('✅ Found associated lawyer ID:', lawyerId);
          setLawyerId(lawyerId);
          return;
        }
      }
      
      console.log('❌ No associated lawyer found for client');
      
    } catch (error) {
      console.error('❌ Error finding lawyer:', error);
    }
  };

  // Find lawyer when component mounts and handle initialization
  useEffect(() => {
    const initializeDashboard = async () => {
      if (currentUser) {
        await findLawyerId();
      }
      // Add small delay to prevent flash of loading state on refresh
      setTimeout(() => {
        setIsInitializing(false);
      }, 100);
    };

    if (!authLoading) {
      initializeDashboard();
    }
  }, [currentUser, authLoading]);

  const markNotificationAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(notification =>
          notification._id === id ? { ...notification, read: true } : notification
        )
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await api.patch('/notifications/mark-all-read');
      setNotifications(prev =>
        prev.map(notification => ({ ...notification, read: true }))
      );
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  const handleChatClick = () => {
    if (lawyerId) {
      console.log('Opening chat with lawyer ID:', lawyerId);
      setIsChatOpen(true);
    } else {
      alert('No lawyer associated with your account. Please contact support.');
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Get full name properly
  const getFullName = () => {
    if (!currentUser) return 'Client';
    
    const firstName = currentUser.firstName || '';
    const lastName = currentUser.lastName || '';
    
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    } else if (firstName) {
      return firstName;
    } else if (lastName) {
      return lastName;
    } else {
      return 'Client';
    }
  };

  // Show consistent loading state while initializing
  if (authLoading || isInitializing) {
    return (
      <div className="dashboard-loading">
        <div className="spinner-large"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  // Show loading state if currentUser is not available yet
  if (!currentUser) {
    return (
      <div className="dashboard-loading">
        <div className="spinner-large"></div>
        <p>Loading user session...</p>
      </div>
    );
  }

  return (
    <>
      <FaArrowLeft style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }} onClick={() => window.history.back()} />
      <div className="dashboard-container">
        {/* Dashboard Header - Fixed spacing and layout */}
        <div className="dashboard-header">
          
          <div className="header-content">
            <div className="welcome-section">
              <h1>Welcome back, {getFullName()}!</h1>
              <p>Here's what's happening with your legal matters today.</p>
            </div>
            
            <div className="header-actions">
              <div className="notification-dropdown">
                <button 
                  className="notification-btn"
                  onClick={() => setShowNotifications(!showNotifications)}
                >
                  <FaBell />
                  {unreadCount > 0 && (
                    <span className="notification-badge">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {showNotifications && (
                  <div className="notification-menu">
                    <div className="notification-header">
                      <h4>Notifications</h4>
                      {unreadCount > 0 && (
                        <button 
                          className="mark-all-read"
                          onClick={markAllNotificationsAsRead}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="notification-list">
                      {notificationsLoading ? (
                        <p className="loading-message">Loading notifications...</p>
                      ) : notificationsError ? (
                        <p className="error-message">{notificationsError}</p>
                      ) : notifications.length > 0 ? (
                        notifications.slice(0, 5).map(notification => (
                          <div
                            key={notification._id}
                            className={`notification-item ${!notification.read ? 'unread' : ''}`}
                            onClick={() => markNotificationAsRead(notification._id)}
                          >
                            <div className="notification-content">
                              <h5>{notification.title}</h5>
                              <p>{notification.message}</p>
                              <span className="notification-time">
                                {new Date(notification.createdAt).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="empty-message">No notifications</p>
                      )}
                    </div>
                    <div className="notification-footer">
                      <Link to="/notifications">View All Notifications</Link>
                    </div>
                  </div>
                )}
              </div>
              
              <button className="chat-btn" onClick={handleChatClick}>
                <FaComments />
                <span>Chat</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats Section */}
        <div className="quick-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <FaCalendarCheck />
            </div>
            <div className="stat-content">
              <h3>{upcomingAppointments.length}</h3>
              <p>Upcoming Appointments</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <FaGavel />
            </div>
            <div className="stat-content">
              <h3>{activeCases.length}</h3>
              <p>Active Cases</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <FaBell />
            </div>
            <div className="stat-content">
              <h3>{unreadCount}</h3>
              <p>Unread Notifications</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>$1,750</h3>
              <p>Total Payments</p>
            </div>
          </div>
        </div>

        {/* Main Dashboard Grid */}
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-header">
              <h3>
                <FaCalendarCheck /> Upcoming Events
              </h3>
              <Link to="/dashboard/appointments" className="view-all">
                View All
              </Link>
            </div>
            <div className="card-content">
              {upcomingAppointments.length > 0 ? (
                <ul className="appointment-list">
                  {upcomingAppointments.map(event => (
                    <li key={event.id} className="appointment-item">
                      <div className="appointment-details">
                        <h4>{event.lawyer}</h4>
                        <p className="specialty">{event.specialty}</p>
                        <div className="appointment-meta">
                          <span className="meta-item">
                            <FaCalendarCheck /> {new Date(event.date).toLocaleDateString()}
                          </span>
                          <span className="meta-item">
                            <FaClock /> {event.time}
                          </span>
                        </div>
                      </div>
                      <div className={`appointment-status status-${event.status || ''}`}>
                        {event.status || ''}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  <FaCalendarCheck className="empty-icon" />
                  <p>No upcoming appointments</p>
                  <Link to="/book-appointment" className="btn btn-primary">
                    <FaPlus /> Book Appointment
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-header">
              <h3>
                <FaGavel /> Active Cases
              </h3>
              <Link to="/dashboard/cases" className="view-all">
                View All
              </Link>
            </div>
            <div className="card-content">
              {activeCases.length > 0 ? (
                <ul className="case-list">
                  {activeCases.map(caseItem => (
                    <li key={caseItem.id} className="case-item">
                      <div className="case-details">
                        <h4>{caseItem.title}</h4>
                        <p className="lawyer-name">Lawyer: {caseItem.lawyer}</p>
                        <div className="case-meta">
                          <span className="meta-item">
                            <FaFileContract /> {caseItem.caseNumber}
                          </span>
                          <span className="meta-item">
                            <FaCalendarCheck /> Next hearing: {caseItem.nextHearing}
                          </span>
                        </div>
                      </div>
                      <div className={`case-status status-${caseItem.status.toLowerCase().replace(' ', '-')}`}>
                        {caseItem.status}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  <FaGavel className="empty-icon" />
                  <p>No active cases</p>
                  <Link to="/dashboard/new-case" className="btn btn-primary">
                    <FaPlus /> New Case
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="dashboard-card payment-history">
            <div className="card-header">
              <h3>
                <FaMoneyBillWave /> Recent Payments
              </h3>
              <Link to="/dashboard/payments" className="view-all">
                View All
              </Link>
            </div>
            <div className="card-content">
              <div className="table-wrapper">
                <table className="payment-table">
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Legal Consultation</td>
                      <td>05/01/2025</td>
                      <td>$150.00</td>
                      <td>
                        <span className="status completed">Completed</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Document Review</td>
                      <td>04/25/2025</td>
                      <td>$250.00</td>
                      <td>
                        <span className="status completed">Completed</span>
                      </td>
                    </tr>
                    <tr>
                      <td>Case Retainer</td>
                      <td>04/15/2025</td>
                      <td>$1,500.00</td>
                      <td>
                        <span className="status pending">Pending</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="dashboard-card quick-links">
            <div className="card-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="card-content">
              <div className="quick-links-grid">
                <Link to="/find-lawyers" className="quick-link">
                  <div className="quick-link-icon">
                    <FaSearch />
                  </div>
                  <span>Find Lawyers</span>
                </Link>
                <Link to="/documents" className="quick-link">
                  <div className="quick-link-icon">
                    <FaFileContract />
                  </div>
                  <span>Documents</span>
                </Link>
                <Link to="/causelist" className="quick-link">
                  <div className="quick-link-icon">
                    <FaGavel />
                  </div>
                  <span>Causelist</span>
                </Link>
                <Link to="/dashboard/payments" className="quick-link">
                  <div className="quick-link-icon">
                    <FaMoneyBillWave />
                  </div>
                  <span>Make Payment</span>
                </Link>
                <Link to="/book-appointment" className="quick-link">
                  <div className="quick-link-icon">
                    <FaCalendarCheck />
                  </div>
                  <span>Book Appointment</span>
                </Link>
                <Link to="/settings" className="quick-link">
                  <div className="quick-link-icon">
                    <FaCog />
                  </div>
                  <span>Settings</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <ReactModal
        isOpen={isChatOpen}
        onRequestClose={() => setIsChatOpen(false)}
        ariaHideApp={false}
        style={{ overlay: { zIndex: 1000 } }}
      >
        {/* {lawyerId && <ChatRoomPage lawyerId={lawyerId} onClose={() => setIsChatOpen(false)} />} */}
      </ReactModal>
    </>
  );
};

export default Dashboard;