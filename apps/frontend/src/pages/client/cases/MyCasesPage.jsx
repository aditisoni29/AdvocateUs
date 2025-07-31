import React, { useState, useEffect } from 'react';
<<<<<<< HEAD
import { Search, Filter, Calendar, User, MapPin, FileText, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { FaArrowLeft } from 'react-icons/fa';
=======
import { Search, Filter, Calendar, User, MapPin, FileText, Clock, CheckCircle, XCircle, AlertCircle, X, Phone, Mail, Building, Gavel, ExternalLink, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import '../../../styles/pages/MyCasesPage.css';
>>>>>>> f0c34f06542a27e9feeab8021bd8526802b84087

const MyCasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedCase, setSelectedCase] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setCases([
        {
          id: 'CIV-2025-001',
          title: 'Smith v. Johnson',
          status: 'Active',
          court: 'Supreme Court',
          nextHearing: '2025-05-15',
          lawyer: {
            name: 'Sarah Johnson',
            phone: '+1 (555) 123-4567',
            email: 'sarah.johnson@lawfirm.com',
            specialization: 'Civil Law'
          },
          description: 'Civil dispute regarding property ownership and boundary lines between neighboring properties',
          priority: 'High',
          lastUpdate: '2025-07-20',
          filedDate: '2025-01-15',
          plaintiffs: ['John Smith', 'Mary Smith'],
          defendants: ['Robert Johnson', 'Johnson Real Estate LLC'],
          caseType: 'Civil Property Dispute',
          estimatedValue: '$450,000',
          documents: ['Property Deed', 'Survey Report', 'Witness Statements'],
          recentUpdates: [
            { date: '2025-07-20', update: 'Motion for summary judgment filed' },
            { date: '2025-07-15', update: 'Discovery phase completed' },
            { date: '2025-07-10', update: 'Expert witness deposition scheduled' }
          ]
        },
        {
          id: 'CRM-2025-042',
          title: 'State v. Williams',
          status: 'Closed',
          court: 'District Court',
          nextHearing: '2025-04-10',
          lawyer: {
            name: 'Michael Chen',
            phone: '+1 (555) 987-6543',
            email: 'michael.chen@publicdefender.gov',
            specialization: 'Criminal Defense'
          },
          description: 'Criminal case involving theft charges and burglary allegations',
          priority: 'Medium',
          lastUpdate: '2025-07-18',
          filedDate: '2025-02-20',
          plaintiffs: ['State of California'],
          defendants: ['David Williams'],
          caseType: 'Criminal Theft',
          estimatedValue: 'N/A',
          documents: ['Police Report', 'Evidence Log', 'Plea Agreement'],
          recentUpdates: [
            { date: '2025-07-18', update: 'Case closed - Plea agreement accepted' },
            { date: '2025-07-05', update: 'Sentencing hearing completed' },
            { date: '2025-06-28', update: 'Plea negotiations finalized' }
          ]
        },
        {
          id: 'FAM-2025-018',
          title: 'Thompson Custody Case',
          status: 'Pending',
          court: 'Family Court',
          nextHearing: '2025-08-02',
          lawyer: {
            name: 'Emma Rodriguez',
            phone: '+1 (555) 456-7890',
            email: 'emma.rodriguez@familylaw.com',
            specialization: 'Family Law'
          },
          description: 'Child custody and support hearing involving two minor children',
          priority: 'High',
          lastUpdate: '2025-07-22',
          filedDate: '2025-03-10',
          plaintiffs: ['Jennifer Thompson'],
          defendants: ['Mark Thompson'],
          caseType: 'Child Custody & Support',
          estimatedValue: '$2,400/month support',
          documents: ['Custody Evaluation', 'Financial Statements', 'Parenting Plan'],
          recentUpdates: [
            { date: '2025-07-22', update: 'Mediation session scheduled for next week' },
            { date: '2025-07-18', update: 'Child custody evaluation report received' },
            { date: '2025-07-12', update: 'Temporary custody order modified' }
          ]
        },
        {
          id: 'COM-2025-063',
          title: 'ABC Corp Contract Dispute',
          status: 'Active',
          court: 'Commercial Court',
          nextHearing: '2025-07-30',
          lawyer: {
            name: 'David Park',
            phone: '+1 (555) 321-0987',
            email: 'david.park@commerciallaw.com',
            specialization: 'Commercial Law'
          },
          description: 'Breach of contract claim involving software licensing agreement',
          priority: 'Low',
          lastUpdate: '2025-07-24',
          filedDate: '2025-04-05',
          plaintiffs: ['ABC Corporation'],
          defendants: ['TechSoft Solutions Inc.'],
          caseType: 'Contract Breach',
          estimatedValue: '$1.2M damages',
          documents: ['Original Contract', 'Amendment #1', 'Breach Notice'],
          recentUpdates: [
            { date: '2025-07-24', update: 'Settlement discussions initiated' },
            { date: '2025-07-20', update: 'Defendant\'s response filed' },
            { date: '2025-07-15', update: 'Discovery request submitted' }
          ]
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const openModal = (caseItem) => {
    setSelectedCase(caseItem);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCase(null);
  };

  // Function to get icon for status
  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <AlertCircle style={{ width: '1rem', height: '1rem' }} />;
      case 'closed':
        return <CheckCircle style={{ width: '1rem', height: '1rem' }} />;
      case 'pending':
        return <Clock style={{ width: '1rem', height: '1rem' }} />;
      default:
        return <FileText style={{ width: '1rem', height: '1rem' }} />;
    }
  };

  const filteredCases = cases.filter(caseItem => {
    const matchesSearch = caseItem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          caseItem.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          caseItem.lawyer.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'All' || caseItem.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

<<<<<<< HEAD
  const containerStyle = {
    minHeight: '100vh',
    backgroundColor: '#f9fafb'
  };

  const headerStyle = {
    borderBottom: '1px solid #e5e7eb'
  };

  const headerContentStyle = {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '0 16px'
  };

  const headerTitleStyle = {
    padding: '24px 0',
    fontSize: '30px',
    fontWeight: 'bold',
    color: '#111827',
    margin: '0 0 8px 0'
  };

  const headerSubtitleStyle = {
    color: '#4b5563',
    margin: 0
  };

  const mainContentStyle = {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '32px 16px'
  };

  const searchBarStyle = {
    marginBottom: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    alignItems: 'flex-start',
    justifyContent: 'space-between'
  };

  const searchInputContainerStyle = {
    position: 'relative',
    flex: '1',
    maxWidth: '384px'
  };

  const searchIconStyle = {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#9ca3af',
    width: '20px',
    height: '20px'
  };

  const searchInputStyle = {
    width: '100%',
    paddingLeft: '40px',
    paddingRight: '16px',
    paddingTop: '8px',
    paddingBottom: '8px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.2s'
  };

  const filterContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  const filterIconStyle = {
    color: '#9ca3af',
    width: '20px',
    height: '20px'
  };

  const selectStyle = {
    padding: '8px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: 'white'
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '24px'
  };

  const cardStyle = {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
    transition: 'box-shadow 0.2s'
  };

  const cardHoverStyle = {
    ...cardStyle,
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
  };

  const cardContentStyle = {
    padding: '24px'
  };

  const cardHeaderStyle = {
    marginBottom: '16px'
  };

  const cardTitleStyle = {
    fontSize: '18px',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '4px'
  };

  const cardDescriptionStyle = {
    fontSize: '14px',
    color: '#4b5563',
    marginBottom: '8px'
  };

  const caseIdStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: '12px',
    fontWeight: '500',
    color: '#4b5563',
    backgroundColor: '#f3f4f6',
    padding: '4px 8px',
    borderRadius: '4px'
  };

  const badgeContainerStyle = {
    display: 'flex',
    gap: '8px',
    marginBottom: '16px'
  };

  const detailsStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  };

  const detailItemStyle = {
    display: 'flex',
    alignItems: 'center',
    fontSize: '14px',
    color: '#4b5563'
  };

  const detailIconStyle = {
    width: '16px',
    height: '16px',
    marginRight: '8px',
    color: '#9ca3af'
  };

  const cardFooterStyle = {
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid #e5e7eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  };

  const lastUpdatedStyle = {
    fontSize: '12px',
    color: '#6b7280'
  };

  const viewButtonStyle = {
    color: '#2563eb',
    fontSize: '14px',
    fontWeight: '500',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    transition: 'color 0.2s'
  };

  const loadingCardStyle = {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb'
  };

  const skeletonStyle = {
    backgroundColor: '#d1d5db',
    borderRadius: '4px',
    animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
  };

  const emptyStateStyle = {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '48px'
  };

  const emptyIconStyle = {
    margin: '0 auto 16px',
    height: '48px',
    width: '48px',
    color: '#9ca3af'
  };

  const emptyTitleStyle = {
    fontSize: '18px',
    fontWeight: '500',
    color: '#111827',
    marginBottom: '8px'
  };

  const emptyDescriptionStyle = {
    color: '#6b7280'
  };

  const statsGridStyle = {
    marginTop: '48px',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '24px'
  };

  const statCardStyle = {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
    padding: '24px',
    textAlign: 'center'
  };

  const statNumberStyle = {
    fontSize: '30px',
    fontWeight: 'bold',
    marginBottom: '8px'
  };

  const statLabelStyle = {
    fontSize: '14px',
    color: '#4b5563'
=======
  const handleQuickAction = (action) => {
    closeModal();
    switch (action) {
      case 'dashboard':
        navigate('/dashboard');
        break;
      case 'schedule':
        navigate('/dashboard/appointments');
        break;
      case 'documents':
        navigate('/documents');
        break;
      case 'notifications':
        navigate('/notifications');
        break;
      default:
        break;
    }
>>>>>>> f0c34f06542a27e9feeab8021bd8526802b84087
  };

  return (
    <div className="my-cases-container">
      {/* Header */}
<<<<<<< HEAD
      <div style={headerStyle}>
        <div style={headerContentStyle}>
          <div>
            <FaArrowLeft style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }} onClick={() => window.history.back()} />
            <h1 style={headerTitleStyle}>My Cases</h1>
            <p style={headerSubtitleStyle}>Manage and track all your legal cases</p>
=======
      <div className="my-cases-header">
        <div className="my-cases-header-content">
          <div className="my-cases-header-inner">
            <h1 className="my-cases-title">My Cases</h1>
            <p className="my-cases-subtitle">Manage and track all your legal cases</p>
>>>>>>> f0c34f06542a27e9feeab8021bd8526802b84087
          </div>
        </div>
      </div>

      {/* Summary Stats */}
        {!loading && cases.length > 0 && (
          <div style={statsGridStyle}>
            <div style={statCardStyle}>
              <div style={{ ...statNumberStyle, color: '#2563eb' }}>
                {cases.filter(c => c.status === 'Active').length}
              </div>
              <div style={statLabelStyle}>Active Cases</div>
            </div>
            <div style={statCardStyle}>
              <div style={{ ...statNumberStyle, color: '#ca8a04' }}>
                {cases.filter(c => c.status === 'Pending').length}
              </div>
              <div style={statLabelStyle}>Pending Cases</div>
            </div>
            <div style={statCardStyle}>
              <div style={{ ...statNumberStyle, color: '#16a34a' }}>
                {cases.filter(c => c.status === 'Closed').length}
              </div>
              <div style={statLabelStyle}>Closed Cases</div>
            </div>
          </div>
        )}

      {/* Main Content */}
      <div className="my-cases-main-content">
        {/* Analytics Section */}
        {!loading && cases.length > 0 && (
          <div className="my-cases-analytics">
            <div className="my-cases-analytics-card">
              <div className={`my-cases-analytics-number active`}>
                {cases.filter(c => c.status === 'Active').length}
              </div>
              <div className="my-cases-analytics-label">Active Cases</div>
            </div>
            <div className="my-cases-analytics-card">
              <div className={`my-cases-analytics-number pending`}>
                {cases.filter(c => c.status === 'Pending').length}
              </div>
              <div className="my-cases-analytics-label">Pending Cases</div>
            </div>
            <div className="my-cases-analytics-card">
              <div className={`my-cases-analytics-number closed`}>
                {cases.filter(c => c.status === 'Closed').length}
              </div>
              <div className="my-cases-analytics-label">Closed Cases</div>
            </div>
          </div>
        )}

        {/* Search and Filter Bar */}
        <div className="my-cases-search-filter">
          <div className="my-cases-search-container">
            <Search className="my-cases-search-icon" />
            <input
              type="text"
              placeholder="Search cases..."
              className="my-cases-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="my-cases-filter-container">
            <Filter className="my-cases-filter-icon" />
            <select
              className="my-cases-filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Cases Grid */}
        <div className="my-cases-grid">
          {loading ? (
            // Loading Cards
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="my-cases-loading-card">
                <div className="my-cases-loading-card-content">
                  <div className="my-cases-loading-header">
                    <div className="my-cases-loading-title"></div>
                    <div className="my-cases-loading-badge"></div>
                  </div>
                  <div className="my-cases-loading-details">
                    <div className="my-cases-loading-detail wide"></div>
                    <div className="my-cases-loading-detail medium"></div>
                    <div className="my-cases-loading-detail narrow"></div>
                  </div>
                </div>
              </div>
            ))
          ) : filteredCases.length === 0 ? (
            <div className="my-cases-empty">
              <FileText className="my-cases-empty-icon" />
              <h3 className="my-cases-empty-title">No cases found</h3>
              <p className="my-cases-empty-text">
                {searchTerm || filterStatus !== 'All'
                  ? 'Try adjusting your search or filter criteria.'
                  : 'You don\'t have any cases yet.'}
              </p>
            </div>
          ) : (
            filteredCases.map(caseItem => (
              <div key={caseItem.id} className="my-cases-card">
                <div className="my-cases-card-content">
                  {/* Header */}
                  <div className="my-cases-card-header">
                    <h3 className="my-cases-card-title">
                      {caseItem.title}
                    </h3>
                    <p className="my-cases-card-description">{caseItem.description}</p>
                    <span className="my-cases-card-id">
                      {caseItem.id}
                    </span>
                  </div>

                  {/* Status and Priority */}
                  <div className="my-cases-status-priority">
                    <span className={`my-cases-status-badge ${caseItem.status.toLowerCase()}`}>
                      {getStatusIcon(caseItem.status)}
                      {caseItem.status}
                    </span>
                    <span className={`my-cases-priority-badge ${caseItem.priority.toLowerCase()}`}>
                      {caseItem.priority}
                    </span>
                  </div>

                  {/* Case Details */}
                  <div className="my-cases-details">
                    <div className="my-cases-detail-item">
                      <MapPin className="my-cases-detail-icon" />
                      {caseItem.court}
                    </div>
                    <div className="my-cases-detail-item">
                      <User className="my-cases-detail-icon" />
                      {caseItem.lawyer.name}
                    </div>
                    <div className="my-cases-detail-item">
                      <Calendar className="my-cases-detail-icon" />
                      Next: {formatDate(caseItem.nextHearing)}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="my-cases-card-footer">
                    <span className="my-cases-card-updated">
                      Updated {formatDate(caseItem.lastUpdate)}
                    </span>
                    <button
                      className="my-cases-view-details-btn"
                      onClick={() => openModal(caseItem)}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && selectedCase && (
        <div className="my-cases-modal-overlay">
          <div className="my-cases-modal">
            {/* Modal Header */}
            <div className="my-cases-modal-header">
              <div>
                <h2 className="my-cases-modal-title">{selectedCase.title}</h2>
                <p className="my-cases-modal-subtitle">{selectedCase.id}</p>
              </div>
              <button
                onClick={closeModal}
                className="my-cases-modal-close"
              >
                <X style={{ width: '1.5rem', height: '1.5rem' }} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="my-cases-modal-content">
              <div className="my-cases-modal-grid">
                {/* Left Column - Case Details */}
                <div className="my-cases-modal-column">
                  {/* Case Overview */}
                  <div>
                    <h3 className="my-cases-section-header">
                      <Gavel className="my-cases-section-icon" />
                      Case Overview
                    </h3>
                    <div className="my-cases-overview">
                      <div className="my-cases-overview-item">
                        <span className="my-cases-overview-label">Case Type:</span>
                        <span className="my-cases-overview-value">{selectedCase.caseType}</span>
                      </div>
                      <div className="my-cases-overview-item">
                        <span className="my-cases-overview-label">Filed Date:</span>
                        <span className="my-cases-overview-value">{formatDate(selectedCase.filedDate)}</span>
                      </div>
                      <div className="my-cases-overview-item">
                        <span className="my-cases-overview-label">Court:</span>
                        <span className="my-cases-overview-value">{selectedCase.court}</span>
                      </div>
                      <div className="my-cases-overview-item">
                        <span className="my-cases-overview-label">Next Hearing:</span>
                        <span className="my-cases-overview-value">{formatDate(selectedCase.nextHearing)}</span>
                      </div>
                      <div className="my-cases-overview-item">
                        <span className="my-cases-overview-label">Estimated Value:</span>
                        <span className="my-cases-overview-value">{selectedCase.estimatedValue}</span>
                      </div>
                    </div>
                  </div>

                  {/* Parties Involved */}
                  <div>
                    <h3 className="my-cases-section-header">Parties Involved</h3>
                    <div className="my-cases-parties">
                      <div className="my-cases-party-section">
                        <h4 className="my-cases-party-title">Plaintiffs</h4>
                        <ul className="my-cases-party-list">
                          {selectedCase.plaintiffs.map((plaintiff, index) => (
                            <li key={index} className="my-cases-party-item plaintiff">
                              {plaintiff}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="my-cases-party-section">
                        <h4 className="my-cases-party-title">Defendants</h4>
                        <ul className="my-cases-party-list">
                          {selectedCase.defendants.map((defendant, index) => (
                            <li key={index} className="my-cases-party-item defendant">
                              {defendant}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Documents */}
                  <div>
                    <h3 className="my-cases-section-header">
                      <FileText className="my-cases-section-icon" />
                      Key Documents
                    </h3>
                    <div className="my-cases-documents">
                      {selectedCase.documents.map((document, index) => (
                        <div key={index} className="my-cases-document-item">
                          <span className="my-cases-document-name">{document}</span>
                          <button className="my-cases-document-view">
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column - Lawyer & Updates */}
                <div className="my-cases-modal-column">
                  {/* Lawyer Information */}
                  <div>
                    <h3 className="my-cases-section-header">
                      <User className="my-cases-section-icon" />
                      Legal Representation
                    </h3>
                    <div className="my-cases-lawyer-card">
                      <h4 className="my-cases-lawyer-name">{selectedCase.lawyer.name}</h4>
                      <div className="my-cases-lawyer-details">
                        <div className="my-cases-lawyer-detail">
                          <Building className="my-cases-lawyer-icon" />
                          {selectedCase.lawyer.specialization}
                        </div>
                        <div className="my-cases-lawyer-detail">
                          <Phone className="my-cases-lawyer-icon" />
                          {selectedCase.lawyer.phone}
                        </div>
                        <div className="my-cases-lawyer-detail">
                          <Mail className="my-cases-lawyer-icon" />
                          {selectedCase.lawyer.email}
                        </div>
                      </div>
                      <div className="my-cases-lawyer-actions">
                        <button className="my-cases-contact-btn">
                          Contact Lawyer
                        </button>
                        <button className="my-cases-schedule-btn">
                          Schedule Meeting
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Live Updates */}
                  <div>
                    <h3 className="my-cases-section-header">
                      <Bell className="my-cases-section-icon" />
                      Recent Updates
                    </h3>
                    <div className="my-cases-updates">
                      {selectedCase.recentUpdates.map((update, index) => (
                        <div key={index} className="my-cases-update-item">
                          <div className="my-cases-update-date">{formatDate(update.date)}</div>
                          <div className="my-cases-update-text">{update.update}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div>
                    <h3 className="my-cases-section-header">Quick Actions</h3>
                    <div className="my-cases-quick-actions">
                      <button 
                        className="my-cases-action-btn"
                        onClick={() => handleQuickAction('dashboard')}
                      >
                        <ExternalLink className="my-cases-action-icon" />
                        Dashboard
                      </button>
                      <button 
                        className="my-cases-action-btn"
                        onClick={() => handleQuickAction('schedule')}
                      >
                        <Calendar className="my-cases-action-icon" />
                        Schedule
                      </button>
                      <button 
                        className="my-cases-action-btn"
                        onClick={() => handleQuickAction('documents')}
                      >
                        <FileText className="my-cases-action-icon" />
                        Documents
                      </button>
                      <button 
                        className="my-cases-action-btn"
                        onClick={() => handleQuickAction('notifications')}
                      >
                        <Bell className="my-cases-action-icon" />
                        Notifications
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="my-cases-modal-footer">
              <button
                onClick={closeModal}
                className="my-cases-close-btn"
              >
                Close
              </button>
              <button className="my-cases-edit-btn">
                Edit Case
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCasesPage;
