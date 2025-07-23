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
import api from '../../../api/axios';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(null);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [recentCases, setRecentCases] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('🔍 Starting profile data fetch...');
        setIsLoading(true);
        setError(null);
        
        const [userRes, appointmentsRes, casesRes] = await Promise.all([
          api.get('/auth/me'),
          api.get('/appointments/client').catch(err => {
            console.warn('⚠️ Appointments fetch failed:', err);
            return { data: [] };
          }),
          api.get('/cases/recent').catch(err => {
            console.warn('⚠️ Cases fetch failed:', err);
            return { data: [] };
          }),
        ]);

        console.log('✅ User data:', userRes.data);
        console.log('✅ Appointments:', appointmentsRes.data);
        console.log('✅ Cases:', casesRes.data);

        // Handle different response structures with proper null checking
        const userData = userRes.data.user || userRes.data;
        if (!userData) {
          throw new Error('No user data received from server');
        }

        setUser(userData);
        setEditedUser(userData);
        setUpcomingAppointments(appointmentsRes.data.appointments || appointmentsRes.data || []);
        setRecentCases(casesRes.data.cases || casesRes.data || []);
        
      } catch (err) {
        console.error('❌ Error fetching profile data:', err);
        console.error('Error details:', err.response?.data);
        setError(err.message || 'Failed to load profile data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    setIsEditing(false);
    setEditedUser(user);
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setEditedUser({ ...editedUser, [name]: value });
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      console.log('💾 Saving profile data...');
      
      const response = await api.put('/auth/me', editedUser);
      
      console.log('✅ Profile updated:', response.data);
      
      const updatedUser = response.data.user || response.data;
      setUser(updatedUser);
      setEditedUser(updatedUser);
      setIsEditing(false);
    } catch (err) {
      console.error('❌ Error updating profile:', err);
      console.error('Error details:', err.response?.data);
      setError('Failed to update profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Loading state
  if (isLoading && !user) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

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
                  {user?.fullName?.split(' ').map(name => name[0]).join('') || 'U'}
                </div>
                <h2 className="header-user-name">{user?.fullName || 'Unknown User'}</h2>
                <div className="member-since">
                  Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric', month: 'long', day: 'numeric'
                  }) : 'Unknown'}
                </div>
              </div>
            </div>

            <div className="profile-info-card" id="upper-box">
              <button className="edit-button" onClick={() => setIsEditing(!isEditing)} title="Edit Profile">
                <FaPen />
              </button>
              <h3>Personal Information</h3>

              {isEditing ? (
                <ul className="profile-details-list">
                  <li><FaUser /> <strong>Full Name:</strong>{' '}
                    <input 
                      type="text" 
                      name="fullName" 
                      value={editedUser?.fullName || ''} 
                      onChange={handleChange} 
                    />
                  </li>
                  <li><FaEnvelope /> <strong>Email:</strong>{' '}
                    <input 
                      type="email" 
                      name="email" 
                      value={editedUser?.email || ''} 
                      onChange={handleChange} 
                    />
                  </li>
                  <li><FaPhone /> <strong>Phone:</strong>{' '}
                    <input 
                      type="tel" 
                      name="phone" 
                      value={editedUser?.phone || ''} 
                      onChange={handleChange} 
                    />
                  </li>
                  <li><FaIdCard /> <strong>ID Proof:</strong>{' '}
                    <input 
                      type="text" 
                      name="idProof" 
                      value={editedUser?.idProof || ''} 
                      onChange={handleChange} 
                    />
                  </li>
                  <li><FaIdCard /> <strong>Address:</strong>{' '}
                    <input 
                      type="text" 
                      name="address" 
                      value={editedUser?.address || ''} 
                      onChange={handleChange} 
                    />
                  </li>
                  <li>
                    <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={isLoading}>
                      {isLoading ? 'Saving...' : 'Save'}
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={handleCancel} disabled={isLoading} style={{ marginLeft: '0.5rem' }}>
                      Cancel
                    </button>
                  </li>
                </ul>
              ) : (
                <ul className="profile-details-list">
                  <li className="li-name"><FaUser /> <strong>Full Name:</strong> {user?.fullName || 'Not Provided'}</li>
                  <li className="li-email"><FaEnvelope /> <strong>Email:</strong> {user?.email || 'Not Provided'}</li>
                  <li><FaPhone /> <strong>Phone:</strong> {user?.phone || 'Not Provided'}</li>
                  <li><FaIdCard /> <strong>ID Proof:</strong> {user?.idProof || 'Not Provided'}</li>
                  <li className="li-address"><FaIdCard /> <strong>Address:</strong> {user?.address || 'Not Provided'}</li>
                </ul>
              )}
            </div>
          </div>

          <div className="profile-main">
            <div className="profile-section" id="card-appointment">
              <div className="section-header">
                <h3>Upcoming Appointments</h3>
                <a href="/appointments" className="view-all">View All</a>
              </div>
              <div className="appointments-container">
                <div className="appointments-list">
                  {upcomingAppointments.length > 0 ? (
                    upcomingAppointments.map(appt => (
                      <div className="appointment-card" key={appt._id}>
                        <div className="appointment-info">
                          <div className="appointment-primary">
                            <h4>{appt?.type || 'Appointment'}</h4>
                            <p className="appointment-lawyer">with {appt?.lawyerName || 'Unknown'}</p>
                          </div>
                          <div className="appointment-details">
                            <p><FaCalendarAlt className="detail-icon" /> {appt?.date || 'No date'}</p>
                            <p><FaClock className="detail-icon" /> {appt?.time || 'No time'}</p>
                          </div>
                        </div>
                        <div className={`appointment-status ${appt?.status || 'pending'}`}>
                          {appt?.status ? appt.status.charAt(0).toUpperCase() + appt.status.slice(1) : 'Pending'}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <p>You don't have any upcoming appointments</p>
                      <a href="/find-lawyers" className="btn btn-primary">Find a Lawyer</a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="profile-section">
              <div className="section-header">
                <h3>Recent Cases</h3>
                <a href="/cases" className="view-all">View All</a>
              </div>
              <div className="cases-list">
                {recentCases.length > 0 ? (
                  recentCases.map(cs => (
                    <div className="case-card" key={cs._id}>
                      <div className="case-info">
                        <div className="case-primary">
                          <h4>{cs?.title || 'Untitled Case'}</h4>
                          <p className="case-date">
                            <FaCalendarAlt className="detail-icon" /> {cs?.date || 'No date'}
                          </p>
                        </div>
                        <div className="case-details">
                          <p className="case-lawyer">Lawyer: {cs?.lawyer || 'Unknown'}</p>
                          <div className={`case-status ${cs?.status ? cs.status.replace(/\s+/g, '-') : 'pending'}`}>
                            {cs?.status ? cs.status.charAt(0).toUpperCase() + cs.status.slice(1) : 'Pending'}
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