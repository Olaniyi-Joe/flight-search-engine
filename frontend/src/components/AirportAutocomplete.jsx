import React, { useState, useEffect, useRef, useMemo } from 'react';
import { FaSearch, FaPlane, FaMapMarkerAlt } from 'react-icons/fa';
import { useDebounce } from '../hooks/useDebounce';

const AirportAutocomplete = ({
  label,
  value,
  onChange,
  placeholder = 'City or airport',
  className = '',
  required = false,
}) => {
  const [inputValue, setInputValue] = useState(value || '');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  
  const debouncedInput = useDebounce(inputValue, 300);

  // Calculate suggestions using useMemo instead of useEffect
  const suggestions = useMemo(() => {
    if (debouncedInput.length < 2) {
      return [];
    }
    
    // In a real app, this would be an API call
    // For now, return empty array
    return [];
  }, [debouncedInput]);

  // Handle clicks outside the component
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch airport suggestions (simplified)
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedInput.length < 2) {
        // No state update needed here - suggestions are handled by useMemo
        return;
      }

      setIsLoading(true);
      try {
        // API call would go here
        // For now, we'll keep it simple
      } catch (error) {
        console.error('Error fetching airports:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedInput]);

  const handleInputChange = (e) => {
    const newValue = e.target.value.toUpperCase();
    setInputValue(newValue);
    onChange(newValue);
    
    // Open suggestions if we have text
    if (newValue.length >= 2) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  const handleSelect = (airport) => {
    setInputValue(airport.iataCode);
    onChange(airport.iataCode);
    setIsOpen(false);
  };

  const handleFocus = () => {
    if (inputValue.length >= 2 && suggestions.length > 0) {
      setIsOpen(true);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <FaSearch className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
          required={required}
          autoComplete="off"
        />
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute right-3 top-10">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Suggestions dropdown */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
          {suggestions.map((airport, index) => (
            <button
              key={`${airport.iataCode}-${index}`}
              type="button"
              onClick={() => handleSelect(airport)}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors border-b last:border-b-0"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-1">
                    {airport.type === 'AIRPORT' ? (
                      <FaPlane className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                    ) : (
                      <FaMapMarkerAlt className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                    )}
                    <div className="font-medium">
                      {airport.name} <span className="text-blue-600">({airport.iataCode})</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 ml-6">
                    {airport.city}, {airport.country}
                  </div>
                </div>
                <div className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded ml-2 flex-shrink-0">
                  {airport.type.toLowerCase()}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results message */}
      {isOpen && !isLoading && suggestions.length === 0 && debouncedInput.length >= 2 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <p className="text-gray-500 text-center">No airports found</p>
        </div>
      )}
    </div>
  );
};

export default AirportAutocomplete;