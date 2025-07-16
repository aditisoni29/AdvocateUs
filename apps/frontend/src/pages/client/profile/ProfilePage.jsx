/*    layout for profile page*/ 
import React, { useState, useEffect } from 'react';
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaIdCard,
  FaPen,
  FaCalendarAlt,
  FaClock,
  FaFileAlt,
} from 'react-icons/fa';
import '../../../styles/pages/profile.css';
import ClientNavbar from '../../../components/navbars/ClientNavbar';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(null);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [recentCases, setRecentCases] = useState([]);

  // Fetch user data (simulated)
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const mockUser = {
        id: '12345',
        fullName: 'John Doe',
        email: 'john.doe@example.com',
        phone: '9876543210',
        idProof: 'PAN-ABCDE1234F',
        joinedDate: 'May 1, 2025',
        address: '123 Legal Street, New Delhi, 110001',
      };

      setUser(mockUser);
      setEditedUser(mockUser);
      setIsLoading(false);

      // Simulate appointments data
      setUpcomingAppointments([
        {
    id: 'appt-001',
    lawyerName: 'Sarah Johnson',
    date: 'May 10, 2025',
    time: '10:00 AM',
    type: 'Property Dispute',
    status: 'confirmed',
  },
  {
    id: 'appt-002',
    lawyerName: 'Michael Chen',
    date: 'May 11, 2025',
    time: '2:30 PM',
    type: 'Contract Review',
    status: 'pending',
  },
  {
    id: 'appt-003',
    lawyerName: 'Alicia Moore',
    date: 'May 12, 2025',
    time: '1:00 PM',
    type: 'Family Law Consultation',
    status: 'confirmed',
  },
  {
    id: 'appt-004',
    lawyerName: 'James Patel',
    date: 'May 13, 2025',
    time: '3:15 PM',
    type: 'Criminal Defense',
    status: 'cancelled',
  },
  {
    id: 'appt-005',
    lawyerName: 'Nina Alvarez',
    date: 'May 14, 2025',
    time: '11:00 AM',
    type: 'Business Formation',
    status: 'confirmed',
  },
  {
    id: 'appt-006',
    lawyerName: 'Robert King',
    date: 'May 15, 2025',
    time: '9:30 AM',
    type: 'Tax Law Advice',
    status: 'rescheduled',
  },
  {
    id: 'appt-007',
    lawyerName: 'Laura White',
    date: 'May 16, 2025',
    time: '4:00 PM',
    type: 'Employment Dispute',
    status: 'pending',
  },
      ]);

      // Simulate cases data
      setRecentCases([
        {
          id: 'case-001',
          title: 'Property Title Verification',
          date: 'April 25, 2025',
          lawyer: 'Sarah Johnson',
          status: 'in progress',
        },
        {
          id: 'case-002',
          title: 'Rental Agreement',
          date: 'April 15, 2025',
          lawyer: 'David Williams',
          status: 'completed',
        },
         {
    id: 'case-002',
    title: 'Breach of Contract',
    date: 'April 27, 2025',
    lawyer: 'Michael Chen',
    status: 'open',
  },
  {
    id: 'case-003',
    title: 'Child Custody Dispute',
    date: 'April 30, 2025',
    lawyer: 'Alicia Moore',
    status: 'in progress',
  },
  {
    id: 'case-004',
    title: 'Fraud Investigation',
    date: 'May 2, 2025',
    lawyer: 'James Patel',
    status: 'closed',
  },
  {
    id: 'case-005',
    title: 'Business Merger Review',
    date: 'May 5, 2025',
    lawyer: 'Nina Alvarez',
    status: 'on hold',
  },
  {
    id: 'case-006',
    title: 'Tax Evasion Case',
    date: 'May 7, 2025',
    lawyer: 'Robert King',
    status: 'in progress',
  },
  {
    id: 'case-007',
    title: 'Wrongful Termination',
    date: 'May 9, 2025',
    lawyer: 'Laura White',
    status: 'open',
  },
      ]);
    }, 1500);
  }, []);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedUser(user);
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setEditedUser({
      ...editedUser,
      [name]: value,
    });
  };

  const handleSave = async () => {
    setIsLoading(true);

    // Simulate API call to update user data
    setTimeout(() => {
      setUser(editedUser);
      setIsEditing(false);
      setIsLoading(false);
    }, 1000);
  };

  if (isLoading && !user) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <>
      <ClientNavbar />
      <div className="profile-page">
        <div className="profile-header">
          <h1>My Profile</h1>
          <p>Manage your account information and view your cases</p>
        </div>

        <div className="profile-content">
          <div className='upper-box'>
          <div className="profile-sidebar" id="upper-box">
            {/* <div className="profile-section"> */}
              <div className="profile-card-header">
                <div className="profile-avatar">
                  {user.fullName
                    .split(' ')
                    .map(name => name[0])
                    .join('')}
                </div>
                <h2 className='header-user-name' >{user.fullName}</h2>
                <div className="member-since">Member since {user.joinedDate}</div>
              </div>
            {/* </div> */}
          </div>
          <div className="profile-info-card" id="upper-box">              
              <button
                className="edit-button"
                onClick={() => setIsEditing(!isEditing)}
                title="Edit Profile"
              >
                <FaPen />
              </button>
              <h3>Personal Information</h3>
              {isEditing ? (
                <ul className="profile-details-list">
                  <li>
                    <FaUser /> <strong>Full Name:</strong>{' '}
                    <input
                      type="text"
                      value={editedUser.fullName}
                      name="fullName"
                      onChange={handleChange}
                    />
                  </li>
                  <li>
                    <FaEnvelope /> <strong>Email:</strong>{' '}
                    <input
                      type="email"
                      value={editedUser.email}
                      name="email"
                      onChange={handleChange}
                    />
                  </li>
                  <li>
                    <FaPhone /> <strong>Phone:</strong>{' '}
                    <input type="tel" value={editedUser.phone} name="phone" onChange={handleChange} />
                  </li>
                  <li>
                    <FaIdCard /> <strong>ID Proof:</strong>{' '}
                    <input
                      type="text"
                      value={editedUser.idProof}
                      name="idProof"
                      onChange={handleChange}
                    />
                  </li>
                  <li>
                    <FaIdCard  /> <strong>Address:</strong>{' '}
                    <input
                      type="text"
                      value={editedUser.address}
                      name="address"
                      onChange={handleChange}
                    />
                  </li>
                  <li>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={handleSave}
                      disabled={isLoading}
                    >
                      {isLoading ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={handleCancel}
                      disabled={isLoading}
                      style={{ marginLeft: '0.5rem' }}
                    >
                      Cancel
                    </button>
                  </li>
                </ul>
              ) : (
                <ul className="profile-details-list">
                  <li className='li-name'>
                    <FaUser /> <strong>Full Name:</strong> {user.fullName}
                  </li>
                  <li className='li-email'>
                    <FaEnvelope /> <strong>Email:</strong> {user.email}
                  </li>
                  <li>
                    <FaPhone /> <strong>Phone:</strong> {user.phone}
                  </li>
                  <li>
                    <FaIdCard /> <strong>ID Proof:</strong> {user.idProof}
                  </li>
                  <li className='li-address'>
                    <FaIdCard /> <strong>Address:</strong> {user.address}
                  </li>

                </ul>
              )}
            </div>
          </div>
          <div className="profile-main">

            <div className="profile-section" id="card-appointment" >
              <div className="section-header" >
                <h3>Upcoming Appointments</h3>
                <a href="/appointments" className="view-all">
                  View All
                </a>
              </div>
          <div className="appointments-container">
              <div className="appointments-list">
                {upcomingAppointments.length > 0 ? (
                  upcomingAppointments.map(appointment => (
                    <div className="appointment-card" key={appointment.id}>
                      <div className="appointment-info">
                        <div className="appointment-primary">
                          <h4>{appointment.type}</h4>
                          <p className="appointment-lawyer">with {appointment.lawyerName}</p>
                        </div>
                        <div className="appointment-details">
                          <p>
                            <FaCalendarAlt className="detail-icon" />
                            {appointment.date}
                          </p>
                          <p>
                            <FaClock className="detail-icon" />
                            {appointment.time}
                          </p>
                        </div>
                      </div>
                      <div className={`appointment-status ${appointment.status}`}>
                        {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    <p>You don't have any upcoming appointments</p>
                    <a href="/find-lawyers" className="btn btn-primary">
                      Find a Lawyer
                    </a>
                  </div>
                )}
              </div>
           </div>
            </div>

            <div className="profile-section">
              <div className="section-header">
                <h3>Recent Cases</h3>
                <a href="/cases" className="view-all">
                  View All
                </a>
              </div>

              <div className="cases-list">
                {recentCases.length > 0 ? (
                  recentCases.map(caseItem => (
                    <div className="case-card" key={caseItem.id}>
                      <div className="case-info">
                        <div className="case-primary">
                          <h4>{caseItem.title}</h4>
                          <p className="case-date">
                            <FaCalendarAlt className="detail-icon" />
                            {caseItem.date}
                          </p>
                        </div>
                        <div className="case-details">
                          <p className="case-lawyer">Lawyer: {caseItem.lawyer}</p>
                          <div className={`case-status ${caseItem.status.replace(' ', '-')}`}>
                            {caseItem.status.charAt(0).toUpperCase() + caseItem.status.slice(1)}
                          </div>
                        </div>
                      </div>
                      <div className="case-actions">
                        <button className="btn btn-secondary btn-sm">
                          <FaFileAlt /> View Details
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    <p>You don't have any recent cases</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
