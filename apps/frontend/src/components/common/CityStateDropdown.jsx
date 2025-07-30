import React, { useState, useEffect, useRef } from 'react';

const CityStateDropdown = ({ 
  value, 
  onChange, 
  onBlur, 
  error, 
  className = '', 
  placeholder = "e.g. New York, NY",
  required = false 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredCities, setFilteredCities] = useState([]);
  const [inputValue, setInputValue] = useState(value || '');
  const dropdownRef = useRef(null);

  // Comprehensive list of major cities and states
  const citiesList = [
    'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ',
    'Philadelphia, PA', 'San Antonio, TX', 'San Diego, CA', 'Dallas, TX', 'San Jose, CA',
    'Austin, TX', 'Jacksonville, FL', 'Fort Worth, TX', 'Columbus, OH', 'Charlotte, NC',
    'San Francisco, CA', 'Indianapolis, IN', 'Seattle, WA', 'Denver, CO', 'Washington, DC',
    'Boston, MA', 'El Paso, TX', 'Nashville, TN', 'Detroit, MI', 'Oklahoma City, OK',
    'Portland, OR', 'Las Vegas, NV', 'Memphis, TN', 'Louisville, KY', 'Baltimore, MD',
    'Milwaukee, WI', 'Albuquerque, NM', 'Tucson, AZ', 'Fresno, CA', 'Sacramento, CA',
    'Mesa, AZ', 'Kansas City, MO', 'Atlanta, GA', 'Long Beach, CA', 'Colorado Springs, CO',
    'Raleigh, NC', 'Miami, FL', 'Virginia Beach, VA', 'Omaha, NE', 'Oakland, CA',
    'Minneapolis, MN', 'Tulsa, OK', 'Arlington, TX', 'Tampa, FL', 'New Orleans, LA',
    'Wichita, KS', 'Cleveland, OH', 'Bakersfield, CA', 'Aurora, CO', 'Anaheim, CA',
    'Honolulu, HI', 'Santa Ana, CA', 'Corpus Christi, TX', 'Riverside, CA', 'Lexington, KY',
    'Stockton, CA', 'Henderson, NV', 'Saint Paul, MN', 'St. Louis, MO', 'Fort Wayne, IN',
    'Jersey City, NJ', 'Chandler, AZ', 'Madison, WI', 'Lubbock, TX', 'Scottsdale, AZ',
    'Reno, NV', 'Buffalo, NY', 'Gilbert, AZ', 'Glendale, AZ', 'North Las Vegas, NV',
    'Winston-Salem, NC', 'Chesapeake, VA', 'Norfolk, VA', 'Fremont, CA', 'Garland, TX',
    'Irving, TX', 'Hialeah, FL', 'Paradise, NV', 'Newark, NJ', 'St. Petersburg, FL',
    'Laredo, TX', 'Chula Vista, CA', 'Jersey City, NJ', 'Chandler, AZ', 'Madison, WI',
    'Lubbock, TX', 'Scottsdale, AZ', 'Reno, NV', 'Buffalo, NY', 'Gilbert, AZ',
    'Glendale, AZ', 'North Las Vegas, NV', 'Winston-Salem, NC', 'Chesapeake, VA',
    'Norfolk, VA', 'Fremont, CA', 'Garland, TX', 'Irving, TX', 'Hialeah, FL',
    'Paradise, NV', 'Newark, NJ', 'St. Petersburg, FL', 'Laredo, TX', 'Chula Vista, CA'
  ];

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    // Create a proper event object with the correct name
    const event = {
      target: {
        name: 'cityState',
        value: newValue
      }
    };
    onChange(event);

    if (newValue.trim() === '') {
      setFilteredCities([]);
      setIsOpen(false);
      return;
    }

    const filtered = citiesList.filter(city =>
      city.toLowerCase().includes(newValue.toLowerCase())
    );
    setFilteredCities(filtered);
    setIsOpen(filtered.length > 0);
  };

  const handleSelectCity = (city) => {
    setInputValue(city);
    onChange({ target: { name: 'cityState', value: city } });
    setIsOpen(false);
  };

  const handleInputBlur = (e) => {
    setTimeout(() => {
      setIsOpen(false);
    }, 200);
    // Create a proper event object with the correct name
    const event = {
      target: {
        name: 'cityState',
        value: inputValue
      }
    };
    if (onBlur) onBlur(event);
  };

  return (
    <div className={`city-state-dropdown ${className}`} ref={dropdownRef}>
      <input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        onFocus={() => {
          if (inputValue.trim() !== '') {
            const filtered = citiesList.filter(city =>
              city.toLowerCase().includes(inputValue.toLowerCase())
            );
            setFilteredCities(filtered);
            setIsOpen(filtered.length > 0);
          }
        }}
        placeholder={placeholder}
        required={required}
        className={`signup-input-main ${error ? 'signup-input-error' : ''}`}
        autoComplete="off"
      />
      
      {isOpen && filteredCities.length > 0 && (
        <div className="city-state-dropdown-list">
          {filteredCities.map((city, index) => (
            <div
              key={index}
              className="city-state-dropdown-item"
              onClick={() => handleSelectCity(city)}
            >
              {city}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CityStateDropdown; 