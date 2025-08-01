import React, { useEffect, useState } from "react";
import {
  FaEnvelope,
  FaIdCard,
  FaPen,
  FaPhone,
  FaUser
} from "react-icons/fa";
// import "styles/pages/profile.css";
// import AdminNavbar from "components/navbars/AdminNavbar";
// import { useAuth } from "hooks/client/useAuth";

import { useAuth } from "../../hooks/client/useAuth";
import api from "../../services/legal/axios";
import "../../styles/pages/profile.css";


const FirmProfilePage = () => {
  const { currentUser } = useAuth();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchUser = async () => {
    try {
      const { data } = await api.get("/v1/users/me");
      setUser(data);
      setEditedUser(data);
    } catch (err) {
      console.error("❌ Failed to fetch user:", err);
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
      console.error("❌ Failed to update profile:", err);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  if (!user) {
    return (
      <div className="profile-loading">
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <>
      
      <div className="profile-page">
        <div className="profile-header">
          <h1>Firm Profile</h1>
          <p>Manage your firm's account and information</p>
        </div>

        <div className="profile-content">
          <div className="upper-box">
            <div className="profile-sidebar" id="upper-box">
              <div className="profile-card-header">
                                 {user.idProof ? (
                   <img
                     src={`http://localhost:5001/uploads/${user.idProof}`}
                     alt="ID Proof"
                     className="profile-avatar-image"
                     style={{ 
                       width: '120px', 
                       height: '120px', 
                       borderRadius: '50%', 
                       objectFit: 'cover',
                       border: '3px solid #e5e7eb'
                     }}
                     onError={(e) => {
                       console.error('❌ Failed to load idProof image:', user.idProof);
                       e.target.style.display = 'none';
                       e.target.nextSibling.style.display = 'flex';
                     }}
                   />
                 ) : user.image ? (
                  <img
                    src={user.image}
                    alt="Avatar"
                    className="profile-avatar-image"
                  />
                ) : (
                  <div className="profile-avatar">
                    {user.name?.split(" ").map((n) => n[0]).join("")}
                  </div>
                )}
                <h2 className="header-user-name">{user.name || "Unnamed Firm"}</h2>
                <div className="member-since">
                  Registered since {new Date(user.createdAt).toLocaleDateString()}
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
              <h3>Firm Information</h3>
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
                          setEditedUser({ ...editedUser, email: e.target.value })
                        }
                      />
                    </li>
                    <li>
                      <FaPhone />
                      <strong>Phone:</strong>
                      <input
                        value={editedUser.phone || ""}
                        onChange={(e) =>
                          setEditedUser({ ...editedUser, phone: e.target.value })
                        }
                      />
                    </li>
                    <li>
                      <FaIdCard />
                      <strong>Address:</strong>
                      <input
                        value={editedUser.address || ""}
                        onChange={(e) =>
                          setEditedUser({ ...editedUser, address: e.target.value })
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
        </div>
      </div>
    </>
  );
};

export default FirmProfilePage;
