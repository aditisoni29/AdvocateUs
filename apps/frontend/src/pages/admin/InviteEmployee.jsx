import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import '../../styles/pages/InviteEmployee.css';

const MOCK_MODE = true; // Set to true to always use mock data for testing
const MOCK_LAWYERS = [
  { id: 1, name: 'Aarav Mehta', email: 'aarav.mehta@example.in' },
  { id: 2, name: 'Bhavna Sharma', email: 'bhavna.sharma@example.in' },
  { id: 3, name: 'Chirag Patel', email: 'chirag.patel@example.in' },
  { id: 4, name: 'Divya Iyer', email: 'divya.iyer@example.in' },
  { id: 5, name: 'Eshan Reddy', email: 'eshan.reddy@example.in' },
];


const InviteEmployee = () => {
  const [search, setSearch] = useState('');
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [lawyers, setLawyers] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [pendingInvites, setPendingInvites] = useState([]);
  const [fetchingInvites, setFetchingInvites] = useState(false);

  // Fetch matching solo lawyers based on input text
  useEffect(() => {
    if (search.trim().length < 2) {
      setLawyers([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      if (MOCK_MODE) {
        // Filter mock lawyers by name
        const filtered = MOCK_LAWYERS.filter(lawyer =>
          lawyer.name.toLowerCase().includes(search.trim().toLowerCase())
        );
        setLawyers(filtered);
        setShowDropdown(true);
        return;
      }
      try {
        const res = await api.get(`/api/lawyers?search=${search}`);
        setLawyers(res.data || []);
        setShowDropdown(true);
      } catch (err) {
        // If API fails, fallback to mock
        const filtered = MOCK_LAWYERS.filter(lawyer =>
          lawyer.name.toLowerCase().includes(search.trim().toLowerCase())
        );
        setLawyers(filtered);
        setShowDropdown(true);
      }
    }, 300); // debounce

    return () => clearTimeout(delayDebounce);
  }, [search]);

  // Fetch pending invites
  useEffect(() => {
    const fetchPendingInvites = async () => {
      setFetchingInvites(true);
      try {
        const res = await api.get('/api/pending-invites');
        setPendingInvites(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingInvites(false);
      }
    };
    fetchPendingInvites();
  }, [success]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    if (!selectedLawyer) {
      setError('Please select a lawyer to invite.');
      return;
    }

    setLoading(true);
    if (MOCK_MODE) {
      // Simulate success and add to pendingInvites
      setTimeout(() => {
        setSuccess('Invitation sent successfully!');
        setPendingInvites(prev => [
          {
            email: selectedLawyer.email,
            dateSent: new Date().toISOString(),
            status: 'Pending',
          },
          ...prev,
        ]);
        setSearch('');
        setSelectedLawyer(null);
        setLawyers([]);
        setShowDropdown(false);
        setMessage('');
        setLoading(false);
      }, 700);
      return;
    }
    try {
      await api.post('/api/invite-employee', {
        email: selectedLawyer.email,
        message,
      });

      setSuccess('Invitation sent successfully!');
      setSearch('');
      setSelectedLawyer(null);
      setLawyers([]);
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
    setSearch(lawyer.name);
    setLawyers([]);
    setShowDropdown(false);
  };

  return (
    <div className="invite-employee-container flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 mt-8">
        <h2 className="text-2xl font-bold mb-6 text-center">Invite Employee</h2>
        <form onSubmit={handleSubmit} className="space-y-4 relative">
          <div className="relative">
            <label className="block text-gray-700 mb-1">
              Search Lawyer by Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Type lawyer name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedLawyer(null);  // reset if new input
              }}
              autoComplete="off"
              disabled={loading}
            />
            {showDropdown && lawyers.length > 0 && (
              <ul className="absolute z-10 bg-white border rounded shadow w-full max-h-60 overflow-y-auto mt-1">
                {lawyers.map((lawyer) => (
                  <li
                    key={lawyer.id}
                    className="px-4 py-2 hover:bg-blue-100 cursor-pointer"
                    onClick={() => handleLawyerSelect(lawyer)}
                  >
                    {lawyer.name} ({lawyer.email})
                  </li>
                ))}
              </ul>
            )}
            {showDropdown && lawyers.length === 0 && (
              <ul className="absolute z-10 bg-white border rounded shadow w-full mt-1">
                <li className="px-4 py-2 text-gray-500">No lawyers found</li>
              </ul>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-1">Custom Message (optional)</label>
            <textarea
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="Add a custom message..."
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 transition"
            disabled={loading || !selectedLawyer}
          >
            {loading ? 'Sending...' : 'Send Invite'}
          </button>

          {success && <div className="text-green-600 mt-2 text-center">{success}</div>}
          {error && <div className="text-red-600 mt-2 text-center">{error}</div>}
        </form>
      </div>

      {/* Pending Invites Cards */}
      <div className="w-full max-w-2xl mt-16">
        <div className="pending-invitations-card-container">
          <h3 className="text-xl font-semibold mb-4 text-center">Pending Invitations</h3>
          <div className="flex flex-col gap-4">
            {fetchingInvites ? (
              <div className="text-center py-4">Loading...</div>
            ) : pendingInvites.length === 0 ? (
              <div className="text-center py-4">No pending invitations.</div>
            ) : (
              pendingInvites.map((invite, idx) => (
                <div
                  key={idx}
                  className="pending-invite-card"
                >
                  <div>
                    <div className="font-semibold text-gray-800">{invite.email}</div>
                    <div className="text-gray-500 text-sm">
                      {invite.dateSent ? new Date(invite.dateSent).toLocaleString() : '-'}
                    </div>
                  </div>
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${invite.status === 'Accepted' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {invite.status || 'Pending'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InviteEmployee;
