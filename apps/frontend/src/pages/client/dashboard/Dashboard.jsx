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
} from 'react-icons/fa';
import ReactModal from 'react-modal';
import { Link } from 'react-router-dom';
import ClientNavbar from '../../../components/navbars/ClientNavbar';
import { useAuth } from '../../../context/client/AuthContext';
import api from '../../../services/legal/axios';
import '../../../styles/pages/dashboard.css';

const Dashboard = () => {
  const { currentUser } = useAuth();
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

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [lawyerId, setLawyerId] = useState(null);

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

  // Find lawyer when component mounts
  useEffect(() => {
    findLawyerId();
  }, [currentUser]);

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

  return (
    <>
      <ClientNavbar />
      <div className="dashboard-page">
        <div className="dashboard-header">
          <h1>Client Dashboard</h1>
          <div className="dashboard-actions">
            <Link to="/book-appointment" className="btn btn-primary">
              <FaCalendarCheck /> Book New Appointment
            </Link>
            <button className="btn btn-secondary" onClick={handleChatClick}>
              <FaComments /> Chat
            </button>
            <div className="notification-dropdown">
              <button className="notification-btn">
                <FaBell />
                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount}
                  </span>
                )}
              </button>
              <div className="notification-menu">
                <h4>Notifications</h4>
                {notificationsLoading ? (
                  <p style={{ padding: '16px', textAlign: 'center', color: '#6c757d' }}>Loading notifications...</p>
                ) : notificationsError ? (
                  <p style={{ color: '#dc3545', fontSize: '0.9rem', textAlign: 'center', padding: '16px' }}>{notificationsError}</p>
                ) : notifications.length > 0 ? (
                  <ul className="notification-list">
                    {notifications.slice(0, 5).map(notification => (
                      <li
                        key={notification._id}
                        className={`notification-item ${!notification.read ? 'unread' : ''}`}
                        onClick={() => markNotificationAsRead(notification._id)}
                      >
                        <div className="notification-content">
                          <h5 style={{ 
                            margin: '0 0 4px 0', 
                            fontSize: '0.95rem', 
                            fontWeight: 600, 
                            color: '#2c3e50' 
                          }}>
                            {notification.title}
                          </h5>
                          <p style={{ 
                            margin: '0 0 4px 0', 
                            fontSize: '0.9rem', 
                            color: '#2c3e50', 
                            lineHeight: '1.3' 
                          }}>
                            {notification.message}
                          </p>
                          <span className="notification-time">
                            {new Date(notification.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-message">No notifications</p>
                )}
                <div className="notification-footer">
                  <Link to="/notifications">View All</Link>
                  {unreadCount > 0 && (
                    <button 
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#8b4513',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        padding: '8px 12px',
                        borderRadius: '4px',
                        transition: 'background 0.2s ease',
                        marginTop: '8px',
                        width: '100%'
                      }}
                      onMouseOver={(e) => e.target.style.background = 'rgba(139, 69, 19, 0.1)'}
                      onMouseOut={(e) => e.target.style.background = 'none'}
                      onClick={markAllNotificationsAsRead}
                    >
                      Mark All as Read
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-header">
              <h3>
                <FaCalendarCheck /> Upcoming Events
              </h3>
              <Link to="/calendar" className="view-all">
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
                <p className="empty-message">No upcoming events</p>
              )}
            </div>
            <div className="card-footer">
              <Link to="/find-lawyers" className="btn btn-secondary">
                Find a Lawyer
              </Link>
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
                <p className="empty-message">No active cases</p>
              )}
            </div>
            <div className="card-footer">
              <Link to="/dashboard/new-case" className="btn btn-secondary">
                New Case Consultation
              </Link>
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
                    <FaUserCircle />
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