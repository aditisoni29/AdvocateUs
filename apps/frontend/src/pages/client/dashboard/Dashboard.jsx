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
import ChatRoomPage from '../communication/ChatRoomPage';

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

  const [notifications, setNotifications] = useState([
    {
      id: 201,
      message: 'Your appointment with John Doe has been confirmed.',
      time: '2 hours ago',
      read: false,
    },
    {
      id: 202,
      message: 'New document uploaded in your case FL-2025-04789.',
      time: '1 day ago',
      read: true,
    },
    {
      id: 203,
      message: 'Your payment for Legal Consultation has been processed.',
      time: '2 days ago',
      read: true,
    },
  ]);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [lawyerId, setLawyerId] = useState(null);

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

  const markNotificationAsRead = id => {
    setNotifications(
      notifications.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const handleChatClick = () => {
    if (lawyerId) {
      console.log('Opening chat with lawyer ID:', lawyerId);
      setIsChatOpen(true);
    } else {
      alert('No lawyer associated with your account. Please contact support.');
    }
  };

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
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="notification-badge">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>
              <div className="notification-menu">
                <h4>Notifications</h4>
                {notifications.length > 0 ? (
                  <ul className="notification-list">
                    {notifications.map(notification => (
                      <li
                        key={notification.id}
                        className={`notification-item ${!notification.read ? 'unread' : ''}`}
                        onClick={() => markNotificationAsRead(notification.id)}
                      >
                        <p>{notification.message}</p>
                        <span className="notification-time">{notification.time}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-message">No notifications</p>
                )}
                <div className="notification-footer">
                  <Link to="/notifications">View All</Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-header">
              <h3>
                <FaCalendarCheck /> Upcoming Appointments
              </h3>
              {/* CORRECTED: Changed from /appointments to /dashboard/appointments */}
              <Link to="/dashboard/appointments" className="view-all">
                View All
              </Link>
            </div>
            <div className="card-content">
              {upcomingAppointments.length > 0 ? (
                <ul className="appointment-list">
                  {upcomingAppointments.map(appointment => (
                    <li key={appointment.id} className="appointment-item">
                      <div className="appointment-details">
                        <h4>{appointment.lawyer}</h4>
                        <p className="specialty">{appointment.specialty}</p>
                        <div className="appointment-meta">
                          <span className="meta-item">
                            <FaCalendarCheck /> {appointment.date}
                          </span>
                          <span className="meta-item">
                            <FaClock /> {appointment.time}
                          </span>
                        </div>
                      </div>
                      <div className={`appointment-status status-${appointment.status}`}>
                        {appointment.status}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-message">No upcoming appointments</p>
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
              {/* CORRECTED: Changed from /cases to /dashboard/cases */}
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
              {/* CORRECTED: Changed from /cases/new to /book-appointment */}
              <Link to="/book-appointment" className="btn btn-secondary">
                New Case Consultation
              </Link>
            </div>
          </div>

          <div className="dashboard-card payment-history">
            <div className="card-header">
              <h3>
                <FaMoneyBillWave /> Recent Payments
              </h3>
              {/* CORRECTED: Changed from /payments to /dashboard/payments */}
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
                {/* CORRECTED: Changed from /causelist to /causelist */}
                <Link to="/causelist" className="quick-link">
                  <div className="quick-link-icon">
                    <FaGavel />
                  </div>
                  <span>Causelist</span>
                </Link>
                {/* CORRECTED: Changed from /payments/new to /dashboard/payments */}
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
        {lawyerId && <ChatRoomPage lawyerId={lawyerId} onClose={() => setIsChatOpen(false)} />}
      </ReactModal>
    </>
  );
};

export default Dashboard;
