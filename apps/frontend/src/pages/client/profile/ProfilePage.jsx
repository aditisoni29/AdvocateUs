import React, { useState, useEffect } from 'react';
import {
  FaUser, FaEnvelope, FaPhone, FaIdCard, FaPen, FaCalendarAlt, FaClock, FaFileAlt
} from 'react-icons/fa';
import '../../../styles/pages/profile.css';
import ClientNavbar from '../../../components/navbars/ClientNavbar';
import { useAuth } from '../../../hooks/client/useAuth';
import api from '../../../services/legal/axios';
import socket, { connectWithToken } from '../../../services/client/socket';

const ProfilePage = () => {
  const { currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [cases, setCases] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

const fetchUser = async () => {
  try {
    const { data } = await api.get('/v1/users/me');
    console.log("👤 User data from API:", data);
    setUser(data);         // ✅ Fix here
    setEditedUser(data);   // ✅ Fix here
  } catch (err) {
    console.error('❌ Failed to fetch user:', err);
  }
};

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/v1/appointments/client');
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    }
  };

  // const fetchCases = async () => {
  //   try {
  //     const { data } = await api.get('/v1/cases/my');
  //     setCases(data.cases || []);
  //   } catch (err) {
  //     console.error('Failed to fetch cases:', err);
  //   }
  // };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const { data } = await api.put('/users/me', editedUser);
      setUser(data.user);
      setEditedUser(data.user);
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchAppointments();
    // fetchCases();

    const token = localStorage.getItem('token');
    if (token) connectWithToken(token);

    socket.on('profileUpdated', fetchUser);

    return () => {
      socket.off('profileUpdated', fetchUser);
    };
  }, []);

  if (!user) return <div className="profile-loading"><p>Loading your profile...</p></div>;

  // Error state
  if (error && !user) {
    return (
      <div className="profile-error">
        <h2>Error Loading Profile</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  // No user data state
  if (!user) {
    return (
      <div className="profile-error">
        <h2>No Profile Data</h2>
        <p>Unable to load your profile information.</p>
        <button onClick={() => window.location.reload()}>Refresh</button>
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

        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={() => setError(null)}>Dismiss</button>
          </div>
        )}

        <div className="profile-content">
          <div className="upper-box">
            <div className="profile-sidebar" id="upper-box">
              <div className="profile-card-header">
                <div className="profile-avatar">
                  {user.fullName?.split(' ').map(name => name[0]).join('')}
                </div>
                <h2 className="header-user-name">{user.fullName}</h2>
                <div className="member-since">Member since {new Date(user.createdAt).toLocaleDateString()}</div>
              </div>
            </div>

            <div className="profile-info-card" id="upper-box">
              <button className="edit-button" onClick={() => setIsEditing(!isEditing)} title="Edit Profile">
                <FaPen />
              </button>
              <h3>Personal Information</h3>
              <ul className="profile-details-list">
                {isEditing ? (
                  <>
                    <li><FaUser /> <strong>Full Name:</strong>
                      <input name="fullName" value={editedUser.fullName} onChange={e => setEditedUser({ ...editedUser, fullName: e.target.value })} />
                    </li>
                    <li><FaEnvelope /> <strong>Email:</strong>
                      <input name="email" value={editedUser.email} onChange={e => setEditedUser({ ...editedUser, email: e.target.value })} />
                    </li>
                    <li><FaPhone /> <strong>Phone:</strong>
                      <input name="phone" value={editedUser.phone} onChange={e => setEditedUser({ ...editedUser, phone: e.target.value })} />
                    </li>
                    <li><FaIdCard /> <strong>Address:</strong>
                      <input name="address" value={editedUser.address} onChange={e => setEditedUser({ ...editedUser, address: e.target.value })} />
                    </li>
                    <li>
                      <button onClick={handleSave} className="btn btn-primary btn-sm" disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save'}
                      </button>
                      <button onClick={() => setIsEditing(false)} className="btn btn-secondary btn-sm" style={{ marginLeft: 8 }}>
                        Cancel
                      </button>
                    </li>
                  </>
                ) : (
                  <>
                    <li><FaUser /> <strong>Full Name:</strong> {user.fullName}</li>
                    <li><FaEnvelope /> <strong>Email:</strong> {user.email}</li>
                    <li><FaPhone /> <strong>Phone:</strong> {user.phone}</li>
                    <li><FaIdCard /> <strong>Address:</strong> {user.address}</li>
                  </>
                )}
              </ul>
            </div>
          </div>

          <div className="profile-main">
            <div className="profile-section" id="card-appointment">
              <div className="section-header">
                <h3>Upcoming Appointments</h3>
                <a href="/appointments" className="view-all">View All</a>
              </div>
              <div className="appointments-list">
                {appointments.length ? appointments.map(appt => (
                  <div key={appt._id} className="appointment-card">
                    <div className="appointment-info">
                      <div className="appointment-primary">
                        <h4>{appt.type}</h4>
                        <p className="appointment-lawyer">with {appt.lawyerName}</p>
                      </div>
                      <div className="appointment-details">
                        <p><FaCalendarAlt /> {new Date(appt.date).toLocaleDateString()}</p>
                        <p><FaClock /> {appt.time}</p>
                      </div>
                    </div>
                    <div className={`appointment-status ${appt.status}`}>{appt.status}</div>
                  </div>
                )) : (
                  <div className="empty-state">
                    <p>You don't have any upcoming appointments</p>
                    <a href="/find-lawyers" className="btn btn-primary">Find a Lawyer</a>
                  </div>
                )}
              </div>
            </div>

            <div className="profile-section">
              <div className="section-header">
                <h3>Recent Cases</h3>
                <a href="/cases" className="view-all">View All</a>
              </div>
              <div className="cases-list">
                {cases.length ? cases.map(caseItem => (
                  <div key={caseItem._id} className="case-card">
                    <div className="case-info">
                      <div className="case-primary">
                        <h4>{caseItem.title}</h4>
                        <p className="case-date"><FaCalendarAlt /> {new Date(caseItem.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="case-details">
                        <p className="case-lawyer">Lawyer: {caseItem.lawyerName}</p>
                        <div className={`case-status ${caseItem.status}`}>{caseItem.status}</div>
                      </div>
                    </div>
                    <div className="case-actions">
                      <button className="btn btn-secondary btn-sm"><FaFileAlt /> View Details</button>
                    </div>
                  </div>
                )) : (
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

export default ProfilePage;
