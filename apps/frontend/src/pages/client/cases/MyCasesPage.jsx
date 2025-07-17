import React, { useState, useEffect } from 'react';
import '../../../styles/pages/dashboard.css';
import ClientNavbar from '../../../components/navbars/ClientNavbar';

const MyCasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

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
        },
        {
          id: 'CRM-2025-042',
          title: 'State v. Williams',
          status: 'Closed',
          court: 'District Court',
          nextHearing: '2025-04-10',
          lawyer: 'Michael Chen',
        },
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <>
      <ClientNavbar />
      <div className="dashboard-page">
        <div className="dashboard-header">
          <h1>My Cases</h1>
        </div>
        <div className="dashboard-grid">
          {loading ? (
            <div className="empty-message">Loading cases...</div>
          ) : cases.length === 0 ? (
            <div className="empty-message">No cases found.</div>
          ) : (
            cases.map(caseItem => (
              <div className="dashboard-card" key={caseItem.id}>
                <div className="card-header">
                  <h3>{caseItem.title}</h3>
                  <span className={`case-status ${caseItem.status.toLowerCase()}`}>
                    {caseItem.status}
                  </span>
                </div>
                <div className="card-content">
                  <p>
                    <strong>Court:</strong> {caseItem.court}
                  </p>
                  <p>
                    <strong>Lawyer:</strong> {caseItem.lawyer}
                  </p>
                  <p>
                    <strong>Next Hearing:</strong> {caseItem.nextHearing}
                  </p>
                  <p>
                    <strong>Case ID:</strong> {caseItem.id}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default MyCasesPage;
