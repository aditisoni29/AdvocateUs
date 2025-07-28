import React, { useState, useEffect } from "react";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaIdCard,
  FaPen,
  FaCalendarAlt,
  FaClock,
  FaFileAlt,
} from "react-icons/fa";
import "../../../styles/pages/profile.css";
import ClientNavbar from "../../../components/navbars/ClientNavbar";
import { useAuth } from "../../../hooks/client/useAuth";
import api from "../../../services/legal/axios";
import socket, { connectWithToken } from "../../../services/client/socket";

const ProfilePage = () => {
  const { currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [cases, setCases] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);


  const fetchUser = async () => {
    try {
      const { data } = await api.get("/v1/users/me");
      console.log("👤 User data from API:", data);
      setUser(data);
      setEditedUser(data);
    } catch (err) {
      console.error("❌ Failed to fetch user:", err);
    }
  };

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get("/v1/appointments/client");
      setAppointments(data.appointments || []);
    } catch (err) {
      console.error("Failed to fetch appointments:", err);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const { data } = await api.put("/users/me", editedUser);
      setUser(data.user);
      setEditedUser(data.user);
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchAppointments();

    const token = localStorage.getItem("token");
    if (token) connectWithToken(token);

    socket.on("profileUpdated", fetchUser);
    return () => socket.off("profileUpdated", fetchUser);
  }, []);

  if (!user)
    return (
      <div className="profile-loading">
        <p>Loading your profile...</p>
      </div>
    );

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
                {user.image ? (
                  <img
                    src={user.image}
                    alt="Avatar"
                    className="profile-avatar-image"
                  />
                ) : (
                  <div className="profile-avatar">
                    {user.name
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                )}
                <h2 className="header-user-name">
                  {user.name || "Unnamed User"}
                </h2>
                <div className="member-since">
                  Member since {new Date(user.createdAt).toLocaleDateString()}
                </div>
              </div>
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
              <ul className="profile-details-list">
                {isEditing ? (
                  <>
                    <li>
                      <FaUser />
                      <strong>Name:</strong>
                      <input
                        value={editedUser.name || ""}
                        onChange={(e) =>
                          setEditedUser({ ...editedUser, name: e.target.value })
                        }
                      />
                    </li>
                    <li>
                      <FaEnvelope />
                      <strong>Email:</strong>
                      <input
                        value={editedUser.email || ""}
                        onChange={(e) =>
                          setEditedUser({
                            ...editedUser,
                            email: e.target.value,
                          })
                        }
                      />
                    </li>
                    <li>
                      <FaPhone />
                      <strong>Phone:</strong>
                      <input
                        value={editedUser.phone || ""}
                        onChange={(e) =>
                          setEditedUser({
                            ...editedUser,
                            phone: e.target.value,
                          })
                        }
                      />
                    </li>
                    <li>
                      <FaIdCard />
                      <strong>Address:</strong>
                      <input
                        value={editedUser.address || ""}
                        onChange={(e) =>
                          setEditedUser({
                            ...editedUser,
                            address: e.target.value,
                          })
                        }
                      />
                    </li>
                    <li style={{ marginTop: "10px" }}>
                      <button
                        onClick={handleSave}
                        className="btn btn-primary btn-sm"
                        disabled={isSaving}
                      >
                        {isSaving ? "Saving..." : "Save"}
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="btn btn-secondary btn-sm"
                        style={{ marginLeft: 8 }}
                      >
                        Cancel
                      </button>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <FaUser /> <strong>Name:</strong> {user.name}
                    </li>
                    <li>
                      <FaEnvelope /> <strong>Email:</strong> {user.email}
                    </li>
                    <li>
                      <FaPhone /> <strong>Phone:</strong> {user.phone || "N/A"}
                    </li>
                    <li>
                      <FaIdCard /> <strong>Address:</strong>{" "}
                      {user.address || "N/A"}
                    </li>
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
                {appointments.length ? (
                  appointments.map((appt) => (
                    <div key={appt._id} className="appointment-card">
                      <div className="appointment-info">
                        <div className="appointment-primary">
                          <h4>{appt.type || "Appointment"}</h4>
                          <p className="appointment-lawyer">
                            with {appt.lawyerName || "Lawyer"}
                          </p>
                        </div>
                        <div className="appointment-details">
                          <p>
                            <FaCalendarAlt />{" "}
                            {appt.date
                              ? new Date(appt.date).toLocaleDateString(
                                  "en-GB",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )
                              : "Date Unavailable"}
                          </p>
                          <p>
                            <FaClock /> {appt.time || "Time Unavailable"}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`appointment-status ${appt.status.toLowerCase()}`}
                      >
                        {appt.status}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    <p>No upcoming appointments</p>
                    <a href="/find-lawyers" className="btn btn-primary">
                      Find a Lawyer
                    </a>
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
