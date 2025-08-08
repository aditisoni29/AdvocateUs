import React, { useState, useEffect } from 'react';
import { Search, Filter, Calendar, User, MapPin, FileText, Clock, CheckCircle, XCircle, AlertCircle, X, Phone, Mail, Building, Gavel, ExternalLink, Bell, Plus } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import '../../../styles/pages/MyCasesPage.css';

const MyCasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedCase, setSelectedCase] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  // Define the style objects
  const statsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem',
    marginBottom: '2rem'
  };

  const statCardStyle = {
    backgroundColor: '#fff',
    borderRadius: '0.5rem',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    textAlign: 'center'
  };

  const statNumberStyle = {
    fontSize: '2rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem'
  };

  const statLabelStyle = {
    fontSize: '0.875rem',
    color: '#64748b'
  };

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
  };

  return (
    <div className="my-cases-container">
      {/* Header with back button, title, and Add Case button */}
      <div className="my-cases-header">
        <div className="my-cases-header-content">
          <div className="my-cases-header-inner" style={{ 
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            width: '100%'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                <FaArrowLeft 
                  style={{ 
                    cursor: 'pointer', 
                    color: 'black', 
                    marginRight: '16px',
                    fontSize: '1.2rem'
                  }} 
                  onClick={() => window.history.back()} 
                />
                <h1 className="my-cases-title" style={{ margin: 0 }}>My Cases</h1>
              </div>
              <p className="my-cases-subtitle" style={{ margin: '0 0 0 2rem' }}>Manage and track all your legal cases</p>
            </div>
            <Link 
              to="/dashboard/new-case"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                backgroundColor: '#2563eb',
                color: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '0.375rem',
                textDecoration: 'none',
                fontWeight: 500,
                transition: 'background-color 0.2s',
                height: 'fit-content',
                ':hover': {
                  backgroundColor: '#1d4ed8',
                }
              }}
            >
              <Plus size={18} />
              Add Case
            </Link>
          </div>
        </div>
      </div>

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