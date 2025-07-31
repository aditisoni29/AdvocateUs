import React, { useState, useEffect } from 'react';
import { Search, Filter, Calendar, User, MapPin, FileText, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { FaArrowLeft } from 'react-icons/fa';

const MyCasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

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
          lawyer: 'Sarah Johnson',
          description: 'Civil dispute regarding property ownership',
          priority: 'High',
          lastUpdate: '2025-07-20'
        },
        {
          id: 'CRM-2025-042',
          title: 'State v. Williams',
          status: 'Closed',
          court: 'District Court',
          nextHearing: '2025-04-10',
          lawyer: 'Michael Chen',
          description: 'Criminal case involving theft charges',
          priority: 'Medium',
          lastUpdate: '2025-07-18'
        },
        {
          id: 'FAM-2025-018',
          title: 'Thompson Custody Case',
          status: 'Pending',
          court: 'Family Court',
          nextHearing: '2025-08-02',
          lawyer: 'Emma Rodriguez',
          description: 'Child custody and support hearing',
          priority: 'High',
          lastUpdate: '2025-07-22'
        },
        {
          id: 'COM-2025-063',
          title: 'ABC Corp Contract Dispute',
          status: 'Active',
          court: 'Commercial Court',
          nextHearing: '2025-07-30',
          lawyer: 'David Park',
          description: 'Breach of contract claim',
          priority: 'Low',
          lastUpdate: '2025-07-24'
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <AlertCircle style={{ width: '16px', height: '16px' }} />;
      case 'closed':
        return <CheckCircle style={{ width: '16px', height: '16px' }} />;
      case 'pending':
        return <Clock style={{ width: '16px', height: '16px' }} />;
      default:
        return <FileText style={{ width: '16px', height: '16px' }} />;
    }
  };

  const getStatusStyle = (status) => {
    const baseStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '4px 8px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: '500'
    };

    switch (status.toLowerCase()) {
      case 'active':
        return { ...baseStyle, color: '#2563eb', backgroundColor: '#dbeafe' };
      case 'closed':
        return { ...baseStyle, color: '#16a34a', backgroundColor: '#dcfce7' };
      case 'pending':
        return { ...baseStyle, color: '#ca8a04', backgroundColor: '#fef3c7' };
      default:
        return { ...baseStyle, color: '#4b5563', backgroundColor: '#f3f4f6' };
    }
  };

  const getPriorityStyle = (priority) => {
    const baseStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      padding: '4px 8px',
      borderRadius: '9999px',
      fontSize: '12px',
      fontWeight: '500'
    };

    switch (priority.toLowerCase()) {
      case 'high':
        return { ...baseStyle, color: '#dc2626', backgroundColor: '#fee2e2' };
      case 'medium':
        return { ...baseStyle, color: '#ea580c', backgroundColor: '#fed7aa' };
      case 'low':
        return { ...baseStyle, color: '#16a34a', backgroundColor: '#dcfce7' };
      default:
        return { ...baseStyle, color: '#4b5563', backgroundColor: '#f3f4f6' };
    }
  };

  const filteredCases = cases.filter(caseItem => {
    const matchesSearch = caseItem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         caseItem.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         caseItem.lawyer.toLowerCase().includes(searchTerm.toLowerCase());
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
  };

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <div style={headerContentStyle}>
          <div>
            <FaArrowLeft style={{ cursor: 'pointer', color: 'black', marginRight: '16px' }} onClick={() => window.history.back()} />
            <h1 style={headerTitleStyle}>My Cases</h1>
            <p style={headerSubtitleStyle}>Manage and track all your legal cases</p>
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
      <div style={mainContentStyle}>
        {/* Search and Filter Bar */}
        <div style={searchBarStyle}>
          <div style={searchInputContainerStyle}>
            <Search style={searchIconStyle} />
            <input
              type="text"
              placeholder="Search cases..."
              style={searchInputStyle}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#d1d5db';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
          <div style={filterContainerStyle}>
            <Filter style={filterIconStyle} />
            <select
              style={selectStyle}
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
        <div style={gridStyle}>
          {loading ? (
            // Loading Cards
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} style={loadingCardStyle}>
                <div style={cardContentStyle}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ ...skeletonStyle, height: '24px', width: '75%' }}></div>
                    <div style={{ ...skeletonStyle, height: '24px', width: '64px' }}></div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ ...skeletonStyle, height: '16px', width: '50%' }}></div>
                    <div style={{ ...skeletonStyle, height: '16px', width: '66%' }}></div>
                    <div style={{ ...skeletonStyle, height: '16px', width: '33%' }}></div>
                  </div>
                </div>
              </div>
            ))
          ) : filteredCases.length === 0 ? (
            <div style={emptyStateStyle}>
              <FileText style={emptyIconStyle} />
              <h3 style={emptyTitleStyle}>No cases found</h3>
              <p style={emptyDescriptionStyle}>
                {searchTerm || filterStatus !== 'All' 
                  ? 'Try adjusting your search or filter criteria.' 
                  : 'You don\'t have any cases yet.'}
              </p>
            </div>
          ) : (
            filteredCases.map(caseItem => (
              <div 
                key={caseItem.id} 
                style={cardStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1)';
                }}
              >
                <div style={cardContentStyle}>
                  {/* Header */}
                  <div style={cardHeaderStyle}>
                    <div>
                      <h3 style={cardTitleStyle}>
                        {caseItem.title}
                      </h3>
                      <p style={cardDescriptionStyle}>{caseItem.description}</p>
                      <span style={caseIdStyle}>
                        {caseItem.id}
                      </span>
                    </div>
                  </div>

                  {/* Status and Priority */}
                  <div style={badgeContainerStyle}>
                    <span style={getStatusStyle(caseItem.status)}>
                      {getStatusIcon(caseItem.status)}
                      {caseItem.status}
                    </span>
                    <span style={getPriorityStyle(caseItem.priority)}>
                      {caseItem.priority}
                    </span>
                  </div>

                  {/* Case Details */}
                  <div style={detailsStyle}>
                    <div style={detailItemStyle}>
                      <MapPin style={detailIconStyle} />
                      {caseItem.court}
                    </div>
                    <div style={detailItemStyle}>
                      <User style={detailIconStyle} />
                      {caseItem.lawyer}
                    </div>
                    <div style={detailItemStyle}>
                      <Calendar style={detailIconStyle} />
                      Next: {formatDate(caseItem.nextHearing)}
                    </div>
                  </div>

                  {/* Footer */}
                  <div style={cardFooterStyle}>
                    <span style={lastUpdatedStyle}>
                      Updated {formatDate(caseItem.lastUpdate)}
                    </span>
                    <button 
                      style={viewButtonStyle}
                      onMouseEnter={(e) => {
                        e.target.style.color = '#1d4ed8';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.color = '#2563eb';
                      }}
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

      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
        
        @media (min-width: 640px) {
          .search-bar {
            flex-direction: row;
            align-items: center;
          }
        }
      `}</style>
    </div>
  );
};

export default MyCasesPage;