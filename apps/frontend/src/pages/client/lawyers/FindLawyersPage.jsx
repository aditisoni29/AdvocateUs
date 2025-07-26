import React, { useEffect, useState } from 'react';
import { FaBriefcase, FaFilter, FaGavel, FaMapMarkerAlt, FaSearch, FaStar } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import lawyerService from '../../../api/client/lawyerService';
import '../../../styles/pages/findlawyer.css';

// Use the existing axios instance from config/api.js which has proper CSRF handling
import api from '../../../config/api.js';

const FindLawyers = () => {
  const navigate = useNavigate();
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    specialization: '',
    location: '',
    experience: '',
    rating: '',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;
  const [appliedLawyers, setAppliedLawyers] = useState([]);

  // Fetch all lawyers on mount
  useEffect(() => {
    const fetchInitialLawyers = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await lawyerService.getLawyers({}, '', 1, limit);
        const lawyerList = Array.isArray(data) ? data : data.lawyers || [];
        const total = Array.isArray(data) ? data.length : data.total || lawyerList.length;
        setLawyers(lawyerList);
        setTotalPages(Math.ceil(total / limit));
      } catch (err) {
        setError('Failed to fetch initial lawyers. Please try again.');
        setLawyers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialLawyers();
  }, []);

  // Dynamically extract all unique specialties from the fetched lawyers/firms
  const allSpecialties = Array.from(new Set(
    lawyers.flatMap(lawyer =>
      Array.isArray(lawyer.specialties)
        ? lawyer.specialties.map(s => s.trim())
        : (lawyer.specialties ? [lawyer.specialties.trim()] : [])
    )
  ));

  // Filter lawyers client-side
  const getFilteredLawyers = () => {
    let filtered = [...lawyers];
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(lawyer => {
        // Build full name for lawyers
        const fullName = ((lawyer.firstName || '') + ' ' + (lawyer.lastName || '')).trim().toLowerCase();
        // Use firmName for law firms
        const firmName = (lawyer.firmName || '').toLowerCase();
        // Specialties (array or string)
        const specialties = Array.isArray(lawyer.specialties)
          ? lawyer.specialties.join(' ').toLowerCase()
          : (lawyer.specialties || '').toLowerCase();
        // Location fields (combine all possible)
        const location = [
          lawyer.firmAddress,
          lawyer.cityState,
          lawyer.location
        ].filter(Boolean).join(' ').toLowerCase();

        return (
          (fullName && fullName.includes(term)) ||
          (firmName && firmName.includes(term)) ||
          (specialties && specialties.includes(term)) ||
          (location && location.includes(term))
        );
      });
    }
    // Specialization filter (case-insensitive, exact match)
    if (filters.specialization) {
      const specTerm = filters.specialization.trim().toLowerCase();
      filtered = filtered.filter(lawyer => {
        if (Array.isArray(lawyer.specialties)) {
          return lawyer.specialties.some(s => s.trim().toLowerCase() === specTerm);
        }
        return (lawyer.specialization || '').trim().toLowerCase() === specTerm;
      });
    }
    // Location filter (case-insensitive, partial match)
    if (filters.location) {
      const locTerm = filters.location.toLowerCase();
      filtered = filtered.filter(lawyer => {
        const loc = [lawyer.firmAddress, lawyer.cityState, lawyer.location]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return loc.includes(locTerm);
      });
    }
    // Experience filter
    if (filters.experience) {
      filtered = filtered.filter(lawyer =>
        Number(lawyer.yearsOfExperience || lawyer.experience || 0) >= Number(filters.experience)
      );
    }
    // Rating filter
    if (filters.rating) {
      filtered = filtered.filter(lawyer => Number(lawyer.rating || 0) >= Number(filters.rating));
    }
    return filtered;
  };

  const filteredLawyers = getFilteredLawyers();

  // Remove this useEffect that fetches lawyers on search/filter change
  // useEffect(() => { ... }, [searchTerm, filters, currentPage]);
  // Instead, always filter client-side using getFilteredLawyers()
//booking button  handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentPage(1);
    if (name === 'searchTerm') {
      setSearchTerm(value);
    } else {
      setFilters((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilters({
      specialization: '',
      location: '',
      experience: '',
      rating: '',
    });
    setCurrentPage(1);
  };

  const handleBookAppointment = async (lawyerId) => {
    try {
      console.log('Booking appointment for lawyer ID:', lawyerId);
      console.log('Request payload:', { lawyer: lawyerId });
      
      // The api instance from config/api.js automatically handles CSRF tokens and authentication
      await api.post('/v1/attorney/requests', { lawyer: lawyerId });
      setAppliedLawyers(prev => [...prev, lawyerId]);
      alert('Appointment request sent successfully!');
    } catch (err) {
      console.error('Booking appointment error:', err);
      if (err.response?.status === 403) {
        if (err.response.data?.message?.includes('csrf')) {
          alert('Security token error. Please refresh the page and try again.');
        } else {
          alert('Access denied. Please make sure you are logged in as a client.');
        }
      } else if (err.response?.status === 400) {
        alert(err.response.data.error || 'Failed to apply for appointment. Please try again.');
      } else {
        alert('Failed to apply for appointment. Please try again.');
      }
    }
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(<FaStar key={i} className={i <= rating ? 'star filled' : 'star'} />);
    }
    return stars;
  };

  return (
    <div className="find-lawyers-container">
      <section className="find-lawyers-hero">
        <div className="find-lawyers-hero-content">
          <h1>Find the Right Lawyer for Your Case</h1>
          <p>Browse our network of experienced lawyers across various specializations</p>
        </div>
      </section>

      <div className="find-lawyers-header">
        <h1>Expert Legal Help</h1>
        <p>Connect with qualified legal professionals for your specific needs.</p>
      </div>

      <div className="search-filter-container">
        <div className="search-bar">
          <FaSearch className="search-icon" />
          <input
            type="text"
            name="searchTerm"
            value={searchTerm}
            onChange={handleInputChange}
            placeholder="Search by name, specialization, or location..."
          />
          <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
            <FaFilter /> {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        {showFilters && (
          <div className="filters-panel">
            <div className="filters-grid">
              <div className="filter-group">
                <label>Specialization</label>
                <select name="specialization" value={filters.specialization} onChange={handleInputChange}>
                  <option value="">All Specializations</option>
                  {allSpecialties.map((spec, idx) => (
                    <option key={idx} value={spec}>{spec}</option>
                  ))}
                </select>
              </div>
              <div className="filter-group">
                <label>Location</label>
                <select name="location" value={filters.location} onChange={handleInputChange}>
                  <option value="">All Locations</option>
                  <option value="New York">New York</option>
                  <option value="Chicago">Chicago</option>
                  <option value="Los Angeles">Los Angeles</option>
                  <option value="San Francisco">San Francisco</option>
                  <option value="Miami">Miami</option>
                  <option value="Houston">Houston</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Experience (Years)</label>
                <select name="experience" value={filters.experience} onChange={handleInputChange}>
                  <option value="">Any Experience</option>
                  <option value="5">5+ Years</option>
                  <option value="10">10+ Years</option>
                  <option value="15">15+ Years</option>
                  <option value="20">20+ Years</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Rating</label>
                <select name="rating" value={filters.rating} onChange={handleInputChange}>
                  <option value="">Any Rating</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                  <option value="4.8">4.8+ Stars</option>
                </select>
              </div>
            </div>
            <div className="filter-buttons">
              <button className="btn clear-filters" onClick={resetFilters}>
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="loading-spinner-container">
          <div className="loading-spinner"></div>
          <div>Loading lawyers...</div>
        </div>
      ) : filteredLawyers.length === 0 && error ? (
        <div className="no-results">
          <h3 style={{ color: '#d32f2f' }}>Error: {error}</h3>
          <p>Unable to fetch lawyers. Please try again later.</p>
        </div>
      ) : filteredLawyers.length === 0 ? (
        <div className="no-results">
          <h3>No lawyers match your search criteria</h3>
          <p>Try adjusting your filters or search term</p>
        </div>
      ) : (
        <div className="lawyers-grid">
          {filteredLawyers.map((lawyer) => (
            <div className="lawyer-card" key={lawyer.id}>
              <div className="lawyer-image-container">
                <div
                  className="lawyer-image"
                  style={{
                    backgroundImage: `url(${lawyer.profileImage || lawyer.image || '/default-avatar.png'})`,
                  }}
                ></div>
              </div>
              <div className="lawyer-info">
                <h3 className="lawyer-name">
                  {lawyer.firmName
                    ? lawyer.firmName
                    : (lawyer.firstName || lawyer.lastName
                        ? `${lawyer.firstName || ''} ${lawyer.lastName || ''}`.trim()
                        : 'N/A')}
                </h3>
                <div className="lawyer-specialization">
                  <FaGavel className="info-icon" />
                  <span>
                    {Array.isArray(lawyer.specialties) && lawyer.specialties.length > 0
                      ? lawyer.specialties.join(', ')
                      : lawyer.specialization || 'N/A'}
                  </span>
                </div>
                <div className="lawyer-location">
                  <FaMapMarkerAlt className="info-icon" />
                  <span>{lawyer.firmAddress || lawyer.cityState || lawyer.location || 'N/A'}</span>
                </div>
                <div className="lawyer-experience">
                  <FaBriefcase className="info-icon" />
                  <span>{lawyer.yearsOfExperience || lawyer.experience || 'N/A'} years experience</span>
                </div>
                {lawyer.barNumber && (
                  <div className="lawyer-bar-number">
                    <span>Bar Number: {lawyer.barNumber}</span>
                  </div>
                )}
                {lawyer.contact_phone && (
                  <div className="lawyer-contact">
                    <span>Contact: {lawyer.contact_phone}</span>
                  </div>
                )}
                {lawyer.website && (
                  <div className="lawyer-website">
                    <span>Website: <a href={lawyer.website} target="_blank" rel="noopener noreferrer">{lawyer.website}</a></span>
                  </div>
                )}
                {/* Always keep the reviews inside .lawyer-info */}
                <div className="lawyer-rating">
                  <div className="stars">{renderStars(lawyer.rating || 0)}</div>
                  <span className="rating-number">
                    {lawyer.rating || 'N/A'} ({lawyer.reviewsCount || lawyer.reviews || 0} reviews)
                  </span>
                </div>
                <div className="lawyer-rate">
                  <span className="rate">
                    ${lawyer.consultationFee || lawyer.hourlyRate || 'N/A'}/hour
                  </span>
                </div>
                <div className="lawyer-availability">
                  <span className="availability">{lawyer.availability || 'N/A'}</span>
                </div>
                <button
                  className="btn btn-primary book-btn"
                  onClick={() => handleBookAppointment(lawyer._id || lawyer.id)}
                  disabled={appliedLawyers.includes(lawyer._id || lawyer.id)}
                >
                  {appliedLawyers.includes(lawyer._id || lawyer.id) ? 'Applied' : 'Book Appointment'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="lawyer-pagination">
        <button
          className="pagination-button"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          ← Previous
        </button>
        {[...Array(totalPages)].map((_, index) => (
          <button
            key={index + 1}
            className={`pagination-button ${currentPage === index + 1 ? 'active' : ''}`}
            onClick={() => handlePageChange(index + 1)}
          >
            {index + 1}
          </button>
        ))}
        <button
          className="pagination-button"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next →
        </button>
      </div>
    </div>
  );
};

export default FindLawyers;