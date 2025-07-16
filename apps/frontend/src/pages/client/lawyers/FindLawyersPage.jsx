import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaFilter, FaStar, FaMapMarkerAlt, FaBriefcase, FaGavel } from 'react-icons/fa';
import '../../../styles/pages/findlawyer.css';
import lawyerService from '../../../api/client/lawyerService';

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

  // Filter lawyers client-side
  const getFilteredLawyers = () => {
    let filtered = [...lawyers];
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      filtered = filtered.filter(lawyer =>
        (lawyer.name && lawyer.name.toLowerCase().includes(term)) ||
        (lawyer.specialties && lawyer.specialties.join(',').toLowerCase().includes(term)) ||
        (lawyer.location && lawyer.location.toLowerCase().includes(term))
      );
    }
    if (filters.specialization) {
      filtered = filtered.filter(lawyer =>
        (Array.isArray(lawyer.specialties) && lawyer.specialties.includes(filters.specialization)) ||
        lawyer.specialization === filters.specialization
      );
    }
    if (filters.location) {
      filtered = filtered.filter(lawyer => lawyer.location === filters.location);
    }
    if (filters.experience) {
      filtered = filtered.filter(lawyer =>
        Number(lawyer.yearsOfExperience || lawyer.experience || 0) >= Number(filters.experience)
      );
    }
    if (filters.rating) {
      filtered = filtered.filter(lawyer => Number(lawyer.rating || 0) >= Number(filters.rating));
    }
    return filtered;
  };

  const filteredLawyers = getFilteredLawyers();

  // Remove this useEffect that fetches lawyers on search/filter change
  // useEffect(() => { ... }, [searchTerm, filters, currentPage]);
  // Instead, always filter client-side using getFilteredLawyers()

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

  const handleBookAppointment = (lawyerId) => {
    navigate(`/book-appointment/${lawyerId}`);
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
                  <option value="Corporate Law">Corporate Law</option>
                  <option value="Criminal Defense">Criminal Defense</option>
                  <option value="Family Law">Family Law</option>
                  <option value="Intellectual Property">Intellectual Property</option>
                  <option value="Immigration Law">Immigration Law</option>
                  <option value="Personal Injury">Personal Injury</option>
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
                <h3 className="lawyer-name">{lawyer.name || 'N/A'}</h3>
                <div className="lawyer-specialization">
                  <FaGavel className="info-icon" />
                  <span>
                    {Array.isArray(lawyer.specialties)
                      ? lawyer.specialties.join(', ')
                      : lawyer.specialization || 'N/A'}
                  </span>
                </div>
                <div className="lawyer-location">
                  <FaMapMarkerAlt className="info-icon" />
                  <span>{lawyer.location || 'N/A'}</span>
                </div>
                <div className="lawyer-experience">
                  <FaBriefcase className="info-icon" />
                  <span>{lawyer.yearsOfExperience || lawyer.experience || 'N/A'} years experience</span>
                </div>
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
                  onClick={() => handleBookAppointment(lawyer.id)}
                >
                  Book Appointment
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