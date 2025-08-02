import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaBuilding, 
  FaMapMarkerAlt, 
  FaCalendarAlt, 
  FaEnvelope, 
  FaPhone, 
  FaUsers, 
  FaUserTie, 
  FaFileAlt, 
  FaGavel,
  FaIdCard,
  FaCertificate,
  FaExternalLinkAlt,
  FaBell,
  FaTimes,
  FaExclamationCircle
} from 'react-icons/fa';
import { useAuth } from '../../context/client/AuthContext';
import '../../styles/pages/MyFirm.css';

const MyFirm = () => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [showNotices, setShowNotices] = useState(false);

  // Dummy data - replace with actual API calls later
  const firmData = {
    name: "Jain & Associates",
    logo: "/api/placeholder/120/120", // Placeholder logo
    registrationId: "LAW-3245-RJ",
    type: "Corporate Law Firm",
    description: "A leading corporate law firm specializing in business law, mergers & acquisitions, and corporate compliance. Established in 2010, we serve clients across multiple industries with dedicated legal expertise.",
    location: "Mumbai, Maharashtra, India",
    established: "2010",
    admin: {
      name: "Adv. Rohan Jain",
      role: "Managing Partner",
      email: "rohan.jain@jainassociates.com",
      phone: "+91 98765 43210",
      barLicenseId: "BAR-MH-2008-1234"
    },
    employees: [
      {
        id: 1,
        name: "Sneha Mehra",
        role: "Senior Paralegal",
        joinedOn: "January 2024",
        department: "Corporate"
      },
      {
        id: 2,
        name: "Akash Singh",
        role: "Associate Lawyer",
        joinedOn: "February 2024",
        department: "Litigation"
      },
      {
        id: 3,
        name: "Priya Sharma",
        role: "Legal Research Assistant",
        joinedOn: "March 2024",
        department: "Research"
      },
      {
        id: 4,
        name: "Rahul Gupta",
        role: "Junior Associate",
        joinedOn: "April 2024",
        department: "Corporate"
      }
    ],
    clientStats: {
      activeClients: 45,
      totalCases: 128,
      successRate: "94%"
    },
    resources: [
      {
        name: "Legal Templates Library",
        type: "Document Templates",
        link: "#"
      },
      {
        name: "Firm Policies & Guidelines",
        type: "Internal Documents",
        link: "#"
      },
      {
        name: "Case Management System",
        type: "Internal Tool",
        link: "#"
      },
      {
        name: "Legal Research Database",
        type: "Research Tool",
        link: "#"
      }
    ],
    notices: [
      {
        id: 1,
        title: "Office Holiday Schedule - Diwali 2024",
        content: "The office will be closed from October 31st to November 3rd for Diwali celebrations. All urgent matters should be handled before October 30th.",
        date: "2024-10-15",
        priority: "medium",
        from: "Adv. Rohan Jain"
      },
      {
        id: 2,
        title: "New Case Management System Training",
        content: "Mandatory training session for the new case management system will be held on November 10th at 2:00 PM in the conference room. All staff members must attend.",
        date: "2024-10-20",
        priority: "high",
        from: "Adv. Rohan Jain"
      },
      {
        id: 3,
        title: "Updated Client Communication Guidelines",
        content: "Please review the updated client communication guidelines document shared in the resources section. All client interactions must follow these new protocols effective immediately.",
        date: "2024-10-25",
        priority: "high",
        from: "Adv. Rohan Jain"
      },
      {
        id: 4,
        title: "Monthly Team Meeting",
        content: "Our monthly team meeting is scheduled for November 5th at 10:00 AM. We'll discuss ongoing cases, new client acquisitions, and team performance.",
        date: "2024-10-28",
        priority: "low",
        from: "Adv. Rohan Jain"
      }
    ]
  };

  const userJoinedDate = currentUser?.joinedDate || "March 2024";
  const unreadNotices = firmData.notices.length;

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'high';
      case 'medium': return 'medium';
      case 'low': return 'low';
      default: return 'medium';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="my-firm-loading">
        <div className="my-firm-loading-content">
          <div className="my-firm-spinner"></div>
          <p className="my-firm-loading-text">Loading firm details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-firm-container">
      <motion.div
        className="my-firm-content my-firm-animate-container"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header with Notice Button */}
        <motion.div variants={itemVariants} className="my-firm-header">
          <div className="my-firm-header-content">
            <div className="my-firm-header-text">
              <h1 className="my-firm-title">My Firm</h1>
              <p className="my-firm-subtitle">View details about your law firm and colleagues</p>
            </div>
            <button 
              className="my-firm-notice-button"
              onClick={() => setShowNotices(true)}
            >
              <FaBell className="my-firm-notice-icon" />
              <span className="my-firm-notice-text">Notices</span>
              {unreadNotices > 0 && (
                <span className="my-firm-notice-badge">{unreadNotices}</span>
              )}
            </button>
          </div>
        </motion.div>

        {/* Notice Modal */}
        {showNotices && (
          <div className="my-firm-notice-overlay" onClick={() => setShowNotices(false)}>
            <div className="my-firm-notice-modal" onClick={(e) => e.stopPropagation()}>
              <div className="my-firm-notice-header">
                <h2 className="my-firm-notice-modal-title">
                  <FaBell className="my-firm-notice-modal-icon" />
                  Firm Notices
                </h2>
                <button 
                  className="my-firm-notice-close"
                  onClick={() => setShowNotices(false)}
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="my-firm-notice-content">
                {firmData.notices.length > 0 ? (
                  <div className="my-firm-notice-list">
                    {firmData.notices.map((notice) => (
                      <div key={notice.id} className="my-firm-notice-item">
                        <div className="my-firm-notice-item-header">
                          <div className="my-firm-notice-item-title-row">
                            <h3 className="my-firm-notice-item-title">{notice.title}</h3>
                            <span className={`my-firm-notice-priority ${getPriorityColor(notice.priority)}`}>
                              <FaExclamationCircle />
                              {notice.priority.toUpperCase()}
                            </span>
                          </div>
                          <div className="my-firm-notice-item-meta">
                            <span className="my-firm-notice-date">{formatDate(notice.date)}</span>
                            <span className="my-firm-notice-from">From: {notice.from}</span>
                          </div>
                        </div>
                        <p className="my-firm-notice-item-content">{notice.content}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="my-firm-notice-empty">
                    <FaBell className="my-firm-notice-empty-icon" />
                    <p>No notices at this time</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Firm Overview Card */}
        <motion.div 
          variants={itemVariants}
          className="my-firm-card"
        >
          <div className="my-firm-overview">
            {/* Logo */}
            <div className="my-firm-logo-container">
              <div className="my-firm-logo my-firm-text-logo">
                {firmData.name.split(' ').map(word => word[0]).join('')}
              </div>
            </div>

            {/* Firm Details */}
            <div className="my-firm-details">
              <div className="my-firm-header-row">
                <h2 className="my-firm-name">
                  {firmData.name}
                </h2>
                <div className="my-firm-registration-badge">
                  <FaIdCard />
                  {firmData.registrationId}
                </div>
              </div>

              <div className="my-firm-info-grid">
                <div className="my-firm-info-item">
                  <FaBuilding className="blue" />
                  <span>{firmData.type}</span>
                </div>
                <div className="my-firm-info-item">
                  <FaMapMarkerAlt className="red" />
                  <span>{firmData.location}</span>
                </div>
                <div className="my-firm-info-item">
                  <FaCalendarAlt className="green" />
                  <span>Est. {firmData.established}</span>
                </div>
              </div>

              <p className="my-firm-description">{firmData.description}</p>
            </div>
          </div>
        </motion.div>

        {/* Admin & User Info Row */}
        <div className="my-firm-two-col">
          {/* Admin Details */}
          <motion.div 
            variants={itemVariants}
            className="my-firm-card-small"
          >
            <div className="my-firm-section-header">
              <FaUserTie className="blue" />
              <h3 className="my-firm-section-title">Firm Administrator</h3>
            </div>

            <div className="my-firm-admin-info">
              <div>
                <h4 className="my-firm-admin-name">{firmData.admin.name}</h4>
                <p className="my-firm-admin-role">{firmData.admin.role}</p>
              </div>

              <div className="my-firm-contact-list">
                <div className="my-firm-contact-item">
                  <FaEnvelope />
                  <a href={`mailto:${firmData.admin.email}`}>
                    {firmData.admin.email}
                  </a>
                </div>
                <div className="my-firm-contact-item">
                  <FaPhone />
                  <a href={`tel:${firmData.admin.phone}`}>
                    {firmData.admin.phone}
                  </a>
                </div>
                <div className="my-firm-contact-item">
                  <FaCertificate />
                  <span>{firmData.admin.barLicenseId}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Your Joining Info */}
          <motion.div 
            variants={itemVariants}
            className="my-firm-journey-card"
          >
            <div className="my-firm-journey-header">
              <FaCalendarAlt />
              <h3 className="my-firm-journey-title">Your Journey</h3>
            </div>

            <div className="my-firm-journey-content">
              <div className="my-firm-journey-item">
                <p>You joined as</p>
                <h4>{currentUser?.role || 'Employee'}</h4>
              </div>

              <div className="my-firm-journey-item">
                <p>Member since</p>
                <h4>{userJoinedDate}</h4>
              </div>

              <div className="my-firm-welcome-message">
                <p>
                  Welcome to the {firmData.name} family! We're glad to have you on our team.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Team Members */}
        <motion.div 
          variants={itemVariants}
          className="my-firm-card"
        >
          <div className="my-firm-team-header">
            <div className="my-firm-section-header">
              <FaUsers className="green" />
              <h3 className="my-firm-section-title">Team Members</h3>
            </div>
            <span className="my-firm-team-count">
              {firmData.employees.length} Members
            </span>
          </div>

          <div className="my-firm-team-grid">
            {firmData.employees.map((employee) => (
              <div 
                key={employee.id}
                className="my-firm-team-member"
              >
                <div className="my-firm-member-header">
                  <div className="my-firm-member-avatar">
                    {employee.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="my-firm-member-info">
                    <h4 className="my-firm-member-name">{employee.name}</h4>
                    <p className="my-firm-member-role">{employee.role}</p>
                  </div>
                </div>
                <div className="my-firm-member-details">
                  <div className="my-firm-member-detail">
                    <FaCalendarAlt />
                    <span>Joined {employee.joinedOn}</span>
                  </div>
                  <div className="my-firm-member-detail">
                    <FaBuilding />
                    <span>{employee.department}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Client Overview & Resources Row */}
        <div className="my-firm-two-col">
          {/* Client Overview */}
          <motion.div 
            variants={itemVariants}
            className="my-firm-card-small"
          >
            <div className="my-firm-section-header">
              <FaGavel className="purple" />
              <h3 className="my-firm-section-title">Client Overview</h3>
            </div>

            <div className="my-firm-stats-grid">
              <div className="my-firm-stat-item">
                <div className="my-firm-stat-number purple">
                  {firmData.clientStats.activeClients}
                </div>
                <div className="my-firm-stat-label">Active Clients</div>
              </div>
              <div className="my-firm-stat-item">
                <div className="my-firm-stat-number blue">
                  {firmData.clientStats.totalCases}
                </div>
                <div className="my-firm-stat-label">Total Cases</div>
              </div>
              <div className="my-firm-stat-item">
                <div className="my-firm-stat-number green">
                  {firmData.clientStats.successRate}
                </div>
                <div className="my-firm-stat-label">Success Rate</div>
              </div>
            </div>

            <div className="my-firm-stat-footer">
              <p>
                Contact your administrator for detailed client information
              </p>
            </div>
          </motion.div>

          {/* Firm Resources */}
          <motion.div 
            variants={itemVariants}
            className="my-firm-card-small"
          >
            <div className="my-firm-section-header">
              <FaFileAlt className="orange" />
              <h3 className="my-firm-section-title">Firm Resources</h3>
            </div>

            <div className="my-firm-resources-list">
              {firmData.resources.map((resource, index) => (
                <div 
                  key={index}
                  className="my-firm-resource-item"
                >
                  <div className="my-firm-resource-info">
                    <h4>{resource.name}</h4>
                    <p>{resource.type}</p>
                  </div>
                  <button className="my-firm-resource-link">
                    <FaExternalLinkAlt />
                  </button>
                </div>
              ))}
            </div>

            <div className="my-firm-resource-footer">
              <p>
                Access shared documents and tools for your work
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default MyFirm;
