import React, { useEffect, useRef, useState } from 'react';
import { FaCheck, FaClock, FaEnvelope, FaTimes, FaUserPlus } from 'react-icons/fa';
import api from '../../api/axios';
import '../../styles/pages/InviteEmployee.css';

const InviteEmployee = () => {
  console.log('=== INVITE EMPLOYEE COMPONENT LOADED ===');
  
  // Add error boundary
  try {
    console.log('InviteEmployee component is rendering...');
  } catch (error) {
    console.error('Error in InviteEmployee:', error);
  }
  
  // Add more detailed logging
  console.log('About to declare state variables...');
  
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  console.log('selectedLawyer state declared');
  
  const [lawyers, setLawyers] = useState([]);
  console.log('lawyers state declared');
  
  const [showDropdown, setShowDropdown] = useState(false);
  console.log('showDropdown state declared');
  
  const [dropdownFocused, setDropdownFocused] = useState(false);
  console.log('dropdownFocused state declared');
  
  const dropdownRef = useRef(null);
  console.log('dropdownRef declared');
  
  const [message, setMessage] = useState('');
  console.log('message state declared');
  
  const [success, setSuccess] = useState('');
  console.log('success state declared');
  
  const [error, setError] = useState('');
  console.log('error state declared');
  
  const [loading, setLoading] = useState(false);
  console.log('loading state declared');
  
  const [pendingInvites, setPendingInvites] = useState([]);
  console.log('pendingInvites state declared');
  
  const [fetchingInvites, setFetchingInvites] = useState(false);
  console.log('fetchingInvites state declared');
  
  const [searchTerm, setSearchTerm] = useState('');
  console.log('searchTerm state declared');
  
  console.log('All state variables declared successfully');

  // Fetch all lawyers from the database on mount
  useEffect(() => {
    console.log('=== FETCHING LAWYERS USEFFECT ===');
    try {
      const fetchLawyers = async () => {
        try {
          console.log('Making API call to /v1/lawyers...');
          const res = await api.get('/v1/lawyers');
          console.log('Lawyers API response:', res.data);
          if (Array.isArray(res.data)) {
            setLawyers(res.data);
            console.log('Set lawyers array:', res.data.length, 'lawyers');
          } else if (Array.isArray(res.data.lawyers)) {
            setLawyers(res.data.lawyers);
            console.log('Set lawyers from nested property:', res.data.lawyers.length, 'lawyers');
          } else {
            setLawyers([]);
            console.log('No lawyers found, set empty array');
          }
        } catch (err) {
          console.error('Error fetching lawyers:', err);
          setLawyers([]);
          setError('Failed to fetch lawyers.');
        }
      };
      fetchLawyers();
    } catch (error) {
      console.error('Error in useEffect:', error);
    }
  }, []);

  // Fetch pending invites
  useEffect(() => {
    const fetchPendingInvites = async () => {
      setFetchingInvites(true);
      try {
        const res = await api.get('/v1/pending-invites');
        setPendingInvites(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingInvites(false);
      }
    };
    fetchPendingInvites();
  }, [success]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!selectedLawyer) {
      setError('Please select a lawyer to invite.');
      return;
    }

    setLoading(true);
    try {
      // Fetch CSRF token
      const csrfRes = await api.get('/csrf-token');
      const csrfToken = csrfRes.data.csrfToken;
      await api.post('/v1/inviteemployee', {
        email: selectedLawyer.email,
        message,
      }, {
        headers: {
          'X-CSRF-Token': csrfToken
        }
      });
      setSuccess('Invitation sent successfully!');
      setSelectedLawyer(null);
      setShowDropdown(false);
      setMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send invitation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLawyerSelect = (lawyer) => {
    setSelectedLawyer(lawyer);
    setShowDropdown(false);
  };

  const handleRemoveSelected = () => {
    setSelectedLawyer(null);
  };

  console.log('=== RENDERING INVITE EMPLOYEE ===');
  
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #e0e7ff 0%, #f0f4ff 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 650, background: 'white', borderRadius: 40, boxShadow: '0 12px 48px rgba(30,64,175,0.18)', padding: 48, marginTop: 32, border: '2.5px solid #bfdbfe' }}>
        <h2 style={{ fontSize: 40, fontWeight: 800, marginBottom: 36, textAlign: 'center', color: '#1e3a8a', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <FaUserPlus style={{ color: '#2563eb', fontSize: 38 }} /> Invite Employee
        </h2>
        {/* Feedback banners */}
        {success && (
          <div style={{ marginBottom: 16, padding: '8px 16px', borderRadius: 8, background: '#bbf7d0', color: '#166534', textAlign: 'center', fontWeight: 500, animation: 'fadeIn 0.5s' }}>
            {success}
          </div>
        )}
        {error && (
          <div style={{ marginBottom: 16, padding: '8px 16px', borderRadius: 8, background: '#fecaca', color: '#991b1b', textAlign: 'center', fontWeight: 500, animation: 'fadeIn 0.5s' }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'relative' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ color: '#334155', fontWeight: 700, marginBottom: 6, fontSize: 22 }}>Add Lawyer <span style={{ color: '#ef4444' }}>*</span></label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative' }} ref={dropdownRef}>
              {/* Search input for lawyer name/email */}
              <input
                type="text"
                value={searchTerm}
                onChange={e => {
                  setSearchTerm(e.target.value);
                  setShowDropdown(e.target.value.length > 0);
                }}
                placeholder="Type lawyer name..."
                style={{
                  border: '2px solid #60a5fa',
                  borderRadius: 16,
                  padding: '16px 20px',
                  fontSize: 20,
                  fontWeight: 600,
                  outline: 'none',
                  boxShadow: '0 1px 4px #93c5fd33',
                  minWidth: 180,
                  background: '#f1f5f9',
                  color: '#1e40af',
                  marginLeft: 0,
                  transition: 'all 0.18s cubic-bezier(0.4,0,0.2,1)'
                }}
                disabled={loading}
              />
              {/* Selected lawyer chip */}
              {selectedLawyer && (
                <span style={{ display: 'flex', alignItems: 'center', background: '#dbeafe', color: '#1e40af', borderRadius: 999, padding: '6px 16px', marginLeft: 8, fontSize: 15, fontWeight: 500, boxShadow: '0 1px 4px rgba(30,64,175,0.07)', animation: 'fadeIn 0.5s' }}>
                    <FaCheck style={{ marginRight: 6, color: '#22c55e' }} />
                    {(selectedLawyer.firstName || selectedLawyer.name) + (selectedLawyer.lastName ? ' ' + selectedLawyer.lastName : '')}
                    <button
                      type="button"
                      style={{ marginLeft: 10, color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}
                      onClick={handleRemoveSelected}
                      aria-label="Remove selected lawyer"
                    >
                      <FaTimes />
                    </button>
                  </span>
              )}
              {/* Dropdown menu: only show if searchTerm.length > 0 and showDropdown is true */}
              {showDropdown && searchTerm.length > 0 && (
                <ul
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 60,
                    zIndex: 40,
                    background: 'linear-gradient(135deg, #dbeafe 0%, #fff 60%, #e0e7ff 100%)',
                    border: '2px solid #2563eb',
                    borderRadius: 32,
                    boxShadow: '0 16px 64px rgba(30,64,175,0.18)',
                    width: 520,
                    maxHeight: 520,
                    overflowY: 'auto',
                    transform: 'scale(0.92)',
                    opacity: 0,
                    animation: 'modernDropdownBounce 0.33s cubic-bezier(0.4,0,0.2,1) forwards',
                    padding: 0,
                    margin: 0
                  }}
                >
                  {(lawyers.filter(lawyer => {
                    const fullName = ((lawyer.firstName || '') + ' ' + (lawyer.lastName || '')).trim().toLowerCase();
                    const nameField = (lawyer.name || '').toLowerCase();
                    const emailField = (lawyer.email || '').toLowerCase();
                    const search = searchTerm.toLowerCase();
                    return (
                      (fullName && fullName.includes(search)) ||
                      (nameField && nameField.includes(search)) ||
                      (emailField && emailField.includes(search))
                    );
                  })).length > 0 ? (
                    lawyers.filter(lawyer => {
                      const fullName = ((lawyer.firstName || '') + ' ' + (lawyer.lastName || '')).trim().toLowerCase();
                      const nameField = (lawyer.name || '').toLowerCase();
                      const emailField = (lawyer.email || '').toLowerCase();
                      const search = searchTerm.toLowerCase();
                      return (
                        (fullName && fullName.includes(search)) ||
                        (nameField && nameField.includes(search)) ||
                        (emailField && emailField.includes(search))
                      );
                    }).map((lawyer) => {
                      const isSelected = selectedLawyer && (selectedLawyer._id || selectedLawyer.id) === (lawyer._id || lawyer.id);
                      return (
                        <li
                          key={lawyer._id || lawyer.id}
                          style={{
                            padding: '28px 38px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 24,
                            cursor: 'pointer',
                            fontSize: 28,
                            fontWeight: isSelected ? 800 : 700,
                            color: isSelected ? '#1e3a8a' : '#1e40af',
                            background: isSelected ? 'linear-gradient(90deg, #93c5fd 0%, #dbeafe 100%)' : undefined,
                            borderRadius: 24,
                            marginBottom: 14,
                            boxShadow: isSelected ? '0 4px 18px #93c5fd55' : undefined,
                            transform: isSelected ? 'scale(1.04)' : undefined,
                            transition: 'all 0.18s cubic-bezier(0.4,0,0.2,1)'
                          }}
                          onClick={() => {
                            handleLawyerSelect(lawyer);
                            setSearchTerm((lawyer.firstName || lawyer.name) + (lawyer.lastName ? ' ' + lawyer.lastName : ''));
                            setShowDropdown(false);
                          }}
                        >
                          <FaUserPlus style={{ color: '#2563eb', fontSize: 36 }} />
                          <span style={{ flex: 1 }}>{(lawyer.firstName || lawyer.name) + (lawyer.lastName ? ' ' + lawyer.lastName : '')}</span>
                          <span style={{ fontSize: 22, color: '#2563eb', background: '#dbeafe', borderRadius: 12, padding: '4px 18px', fontWeight: 700, boxShadow: '0 2px 8px #93c5fd33' }}>{lawyer.email}</span>
                          {isSelected && <FaCheck style={{ marginLeft: 18, color: '#22c55e', fontSize: 36, animation: 'bounceIn 0.5s' }} />}
                        </li>
                      );
                    })
                  ) : (
                    <li style={{ padding: '18px 28px', color: '#93c5fd', fontSize: 19 }}>No lawyers found</li>
                  )}
                </ul>
              )}
            </div>
          </div>

          <div>
            <label style={{ color: '#334155', fontWeight: 700, marginBottom: 6, fontSize: 22 }}>Custom Message <span style={{ color: '#64748b', fontWeight: 400 }}>(optional)</span></label>
            <textarea
              style={{
                width: '100%',
                border: '2px solid #60a5fa',
                borderRadius: 20,
                padding: '16px 20px',
                fontSize: 20,
                fontWeight: 600,
                outline: 'none',
                boxShadow: '0 1px 4px #93c5fd33',
                minHeight: 80,
                resize: 'vertical',
                transition: 'all 0.18s cubic-bezier(0.4,0,0.2,1)'
              }}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="Add a custom message..."
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              background: 'linear-gradient(90deg, #2563eb 0%, #60a5fa 100%)',
              color: 'white',
              padding: '20px 0',
              borderRadius: 20,
              fontWeight: 800,
              fontSize: 26,
              boxShadow: '0 4px 18px #2563eb33',
              border: 'none',
              marginTop: 16,
              marginBottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              opacity: loading || !selectedLawyer ? 0.6 : 1,
              cursor: loading || !selectedLawyer ? 'not-allowed' : 'pointer',
              transition: 'all 0.18s cubic-bezier(0.4,0,0.2,1)'
            }}
            disabled={loading || !selectedLawyer}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><span className="loader" style={{ marginRight: 12 }}></span> Sending...</span>
            ) : (
              <><FaEnvelope style={{ marginRight: 10, fontSize: 28 }} /> Send Invite</>
            )}
          </button>
        </form>
      </div>

      {/* Pending Invites Cards */}
      <div style={{ width: '100%', maxWidth: 900, marginTop: 64 }}>
        <div>
          <h3 style={{ fontSize: 32, fontWeight: 700, marginBottom: 32, textAlign: 'center', color: '#1e3a8a', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <FaClock style={{ color: '#facc15', animation: 'pulse 1.2s infinite', fontSize: 36 }} /> Pending Invitations
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
            {fetchingInvites ? (
              <div style={{ textAlign: 'center', padding: '36px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, animation: 'pulse 1.2s infinite', fontSize: 24 }}>
                <span className="loader" style={{ marginRight: 18 }}></span> Loading...
              </div>
            ) : pendingInvites.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '36px 0', color: '#93c5fd', fontSize: 28 }}>No pending invitations.</div>
            ) : (
              pendingInvites.map((invite, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'linear-gradient(135deg, #dbeafe 0%, #fff 60%, #e0e7ff 100%)',
                    border: '2.5px solid #60a5fa',
                    borderRadius: 48,
                    boxShadow: '0 12px 48px #93c5fd33',
                    padding: '48px 72px',
                    marginBottom: 0,
                    minHeight: 160,
                    animation: 'cardFadeIn 0.6s both',
                    animationDelay: `${idx * 0.08 + 0.1}s`
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontWeight: 800, color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: 20, fontSize: 32 }}>
                      <FaEnvelope style={{ color: '#2563eb', animation: 'fadeIn 0.5s', fontSize: 32 }} />
                      {invite.lawyerId?.email ? (
                        <span style={{ fontWeight: 700, fontSize: 24, color: '#1e40af', marginLeft: 8 }}>{invite.lawyerId.email}</span>
                      ) : (
                        <span style={{ color: '#64748b', fontSize: 20, marginLeft: 8 }}>-</span>
                      )}
                    </div>
                    <div style={{ color: '#2563eb', fontSize: 18, marginTop: 8, fontWeight: 500 }}>
                      {invite.lawyerId?.firstName || invite.lawyerId?.name || ''} {invite.lawyerId?.lastName || ''}
                    </div>
                  </div>
                  <div>
                    <span style={{
                      display: 'inline-block',
                      padding: '18px 38px',
                      borderRadius: 999,
                      fontSize: 28,
                      fontWeight: 800,
                      boxShadow: '0 4px 18px #bbf7d0',
                      background: invite.status === 'Accepted' ? '#bbf7d0' : '#fde68a',
                      color: invite.status === 'Accepted' ? '#166534' : '#92400e',
                      transition: 'all 0.18s',
                      animation: 'badgePop 0.5s',
                      animationName: invite.status === 'Accepted' ? 'badgePop' : 'badgePop, pulse',
                      animationDuration: invite.status === 'Accepted' ? '0.5s' : '0.5s, 1.2s',
                      animationIterationCount: invite.status === 'Accepted' ? '1' : '1, infinite'
                    }}>
                      {invite.status || 'Pending'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      {/* Loader and animation CSS */}
      <style>{`
        .loader {
          border: 3px solid #e0e7ef;
          border-top: 3px solid #2563eb;
          border-radius: 50%;
          width: 22px;
          height: 22px;
          animation: spin 0.8s linear infinite;
          display: inline-block;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes modernDropdownBounce {
          0% { opacity: 0; transform: scale(0.9) translateY(-16px); }
          60% { opacity: 1; transform: scale(1.04) translateY(2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes bounceIn {
          0% { transform: scale(0.5); opacity: 0; }
          60% { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes cardFadeIn {
          from { opacity: 0; transform: translateY(30px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes badgePop {
          0% { transform: scale(0.7); opacity: 0.5; }
          60% { transform: scale(1.15); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default InviteEmployee;
