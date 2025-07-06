import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaFilter, FaStar, FaMapMarkerAlt, FaBriefcase, FaGavel } from 'react-icons/fa';
import '../../../styles/pages/findlawyer.css';

const FindLawyers = () => {
  const navigate = useNavigate();
  const [lawyers, setLawyers] = useState([]);
  const [filteredLawyers, setFilteredLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    specialization: '',
    location: '',
    experience: '',
    rating: '',
  });
  const [showFilters, setShowFilters] = useState(false);

  // Mock data - replace with API call in production
  useEffect(() => {
    const fetchLawyers = async () => {
      try {
        // In production, this would be an API call
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
        const mockLawyers = [
          {
            id: 1,
            name: 'Rebecca Johnson',
            image: '/src/assets/images/lawyer1.jpg',
            specialization: 'Corporate Law',
            location: 'New York, NY',
            experience: 12,
            rating: 4.9,
            reviews: 124,
            hourlyRate: '$250',
            about:
              'Specialized in corporate law with extensive experience in mergers and acquisitions.',
            availability: 'Available next week',
          },
          {
            id: 2,
            name: 'Michael Chen',
            image: '/src/assets/images/lawyer2.jpg',
            specialization: 'Criminal Defense',
            location: 'Chicago, IL',
            experience: 8,
            rating: 4.7,
            reviews: 98,
            hourlyRate: '$200',
            about: 'Passionate criminal defense attorney with a track record of successful cases.',
            availability: 'Available tomorrow',
          },
          {
            id: 3,
            name: 'Sarah Williams',
            image: '/src/assets/images/lawyer3.jpg',
            specialization: 'Family Law',
            location: 'Los Angeles, CA',
            experience: 15,
            rating: 4.8,
            reviews: 156,
            hourlyRate: '$225',
            about: 'Compassionate family law attorney specializing in divorces and child custody.',
            availability: 'Available next week',
          },
          {
            id: 4,
            name: 'James Rodriguez',
            image: '/src/assets/images/lawyer4.jpg',
            specialization: 'Intellectual Property',
            location: 'San Francisco, CA',
            experience: 10,
            rating: 4.6,
            reviews: 87,
            hourlyRate: '$275',
            about: 'Expert in patent law and intellectual property protection strategies.',
            availability: 'Available in 3 days',
          },
          {
            id: 5,
            name: 'Aisha Patel',
            image: '/src/assets/images/lawyer5.jpg',
            specialization: 'Immigration Law',
            location: 'Miami, FL',
            experience: 7,
            rating: 4.8,
            reviews: 76,
            hourlyRate: '$190',
            about:
              'Dedicated immigration attorney helping clients navigate complex immigration issues.',
            availability: 'Available tomorrow',
          },
          {
            id: 6,
            name: 'Robert Thompson',
            image: '/src/assets/images/lawyer6.jpg',
            specialization: 'Personal Injury',
            location: 'Houston, TX',
            experience: 20,
            rating: 4.9,
            reviews: 210,
            hourlyRate: '$300',
            about:
              'Experienced personal injury lawyer with a history of securing significant settlements.',
            availability: 'Available next week',
          },
        ];

        setLawyers(mockLawyers);
        setFilteredLawyers(mockLawyers);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching lawyers:', error);
        setLoading(false);
      }
    };

    fetchLawyers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, filters]);

  const applyFilters = () => {
    let filtered = [...lawyers];

    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(
        lawyer =>
          lawyer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lawyer.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lawyer.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply filters
    if (filters.specialization) {
      filtered = filtered.filter(lawyer => lawyer.specialization === filters.specialization);
    }

    if (filters.location) {
      filtered = filtered.filter(lawyer => lawyer.location.includes(filters.location));
    }

    if (filters.experience) {
      const minExperience = parseInt(filters.experience);
      filtered = filtered.filter(lawyer => lawyer.experience >= minExperience);
    }

    if (filters.rating) {
      const minRating = parseFloat(filters.rating);
      filtered = filtered.filter(lawyer => lawyer.rating >= minRating);
    }

    setFilteredLawyers(filtered);
  };

  const handleInputChange = e => {
    const { name, value } = e.target;
    if (name === 'searchTerm') {
      setSearchTerm(value);
    } else {
      setFilters(prevFilters => ({
        ...prevFilters,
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
    setFilteredLawyers(lawyers);
  };

  const handleBookAppointment = lawyerId => {
    navigate(`/book-appointment/${lawyerId}`);
  };

  const renderStars = rating => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(<FaStar key={i} className={i <= rating ? 'star filled' : 'star'} />);
    }
    return stars;
  };

  return (
    <div className="find-lawyers-container">
      {/* Hero Section */}
      <section className="find-lawyers-hero">
        <div className="find-lawyers-hero-content">
          <h1>Find the Right Lawyer for Your Case</h1>
          <p>
            Browse our network of experienced lawyers across various specializations
          </p>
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
                <select
                  name="specialization"
                  value={filters.specialization}
                  onChange={handleInputChange}
                >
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
        <div className="loading">Loading lawyers...</div>
      ) : filteredLawyers.length === 0 ? (
        <div className="no-results">
          <h3>No lawyers match your search criteria</h3>
          <p>Try adjusting your filters or search term</p>
          <button className="btn btn-primary" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="lawyers-grid">
          {filteredLawyers.map(lawyer => (
            <div className="lawyer-card" key={lawyer.id}>
              <div className="lawyer-image-container">
                <div
                  className="lawyer-image"
                  style={{ backgroundImage: `url(${lawyer.image})` }}
                ></div>
              </div>
              <div className="lawyer-info">
                <h3 className="lawyer-name">{lawyer.name}</h3>
                <div className="lawyer-specialization">
                  <FaGavel className="info-icon" />
                  <span>{lawyer.specialization}</span>
                </div>
                <div className="lawyer-location">
                  <FaMapMarkerAlt className="info-icon" />
                  <span>{lawyer.location}</span>
                </div>
                <div className="lawyer-experience">
                  <FaBriefcase className="info-icon" />
                  <span>{lawyer.experience} years experience</span>
                </div>
                <div className="lawyer-rating">
                  <div className="stars">{renderStars(lawyer.rating)}</div>
                  <span className="rating-number">
                    {lawyer.rating} ({lawyer.reviews} reviews)
                  </span>
                </div>
                <div className="lawyer-rate">
                  <span className="rate">{lawyer.hourlyRate}/hour</span>
                </div>
                <div className="lawyer-availability">
                  <span className="availability">{lawyer.availability}</span>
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
        <button className="pagination-button active">1</button>
        <button className="pagination-button">2</button>
        <button className="pagination-button">3</button>
        <button className="pagination-button">4</button>
        <button className="pagination-button">Next &rarr;</button>
      </div>
    </div>
  );
};

export default FindLawyers;
