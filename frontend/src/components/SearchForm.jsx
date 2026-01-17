import React, { useState, useEffect, useRef } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { 
  FaSearch, 
  FaUser, 
  FaChild, 
  FaBaby, 
  FaPlaneDeparture, 
  FaPlaneArrival,
  FaExchangeAlt,
  FaCalendarAlt,
  FaUsers
} from 'react-icons/fa';
import { useDebounce } from '../hooks/useDebounce';
import flightService from '../services/flightService';

const SearchForm = ({ onSearch, isLoading }) => {
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    departureDate: new Date(),
    returnDate: null,
    passengers: {
      adults: 1,
      children: 0,
      infants: 0
    },
    travelClass: 'ECONOMY',
    nonStop: false
  });

  const [originSuggestions, setOriginSuggestions] = useState([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState([]);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] = useState(false);
  const [isOneWay, setIsOneWay] = useState(false);
  const [isLoadingOrigin, setIsLoadingOrigin] = useState(false);
  const [isLoadingDestination, setIsLoadingDestination] = useState(false);
  
  const originRef = useRef(null);
  const destinationRef = useRef(null);

  // Debounced inputs for API calls
  const debouncedOrigin = useDebounce(formData.origin, 300);
  const debouncedDestination = useDebounce(formData.destination, 300);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (originRef.current && !originRef.current.contains(event.target)) {
        setShowOriginSuggestions(false);
      }
      if (destinationRef.current && !destinationRef.current.contains(event.target)) {
        setShowDestinationSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch airport suggestions for origin
  useEffect(() => {
    const fetchOriginSuggestions = async () => {
      if (debouncedOrigin.length < 2) {
        setOriginSuggestions([]);
        setShowOriginSuggestions(false);
        return;
      }

      setIsLoadingOrigin(true);
      try {
        console.log('Fetching origin suggestions for:', debouncedOrigin);
        const result = await flightService.searchAirports(debouncedOrigin);
        console.log('Origin API result:', result);
        
        if (result.success) {
          setOriginSuggestions(result.data);
          // Only show suggestions if input is still focused and has text
          if (formData.origin.length >= 2) {
            setShowOriginSuggestions(true);
          }
        }
      } catch (error) {
        console.error('Error fetching origin airports:', error);
        setOriginSuggestions([]);
      } finally {
        setIsLoadingOrigin(false);
      }
    };

    fetchOriginSuggestions();
  }, [debouncedOrigin, formData.origin]);

  // Fetch airport suggestions for destination
  useEffect(() => {
    const fetchDestinationSuggestions = async () => {
      if (debouncedDestination.length < 2) {
        setDestinationSuggestions([]);
        setShowDestinationSuggestions(false);
        return;
      }

      setIsLoadingDestination(true);
      try {
        console.log('Fetching destination suggestions for:', debouncedDestination);
        const result = await flightService.searchAirports(debouncedDestination);
        console.log('Destination API result:', result);
        
        if (result.success) {
          setDestinationSuggestions(result.data);
          // Only show suggestions if input is still focused and has text
          if (formData.destination.length >= 2) {
            setShowDestinationSuggestions(true);
          }
        }
      } catch (error) {
        console.error('Error fetching destination airports:', error);
        setDestinationSuggestions([]);
      } finally {
        setIsLoadingDestination(false);
      }
    };

    fetchDestinationSuggestions();
  }, [debouncedDestination, formData.destination]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      
      // Hide suggestions when user clears input
      if (name === 'origin' && value.length < 2) {
        setShowOriginSuggestions(false);
      }
      if (name === 'destination' && value.length < 2) {
        setShowDestinationSuggestions(false);
      }
    }
  };

  const handlePassengerChange = (type, value) => {
    const numValue = parseInt(value) || 0;
    if (numValue < 0 || numValue > 9) return;
    
    setFormData(prev => ({
      ...prev,
      passengers: {
        ...prev.passengers,
        [type]: numValue
      }
    }));
  };

  const handleAirportSelect = (airport, type) => {
    console.log('Selected airport:', airport.iataCode);
    setFormData(prev => ({ ...prev, [type]: airport.iataCode }));
    
    if (type === 'origin') {
      setOriginSuggestions([]);
      setShowOriginSuggestions(false);
    } else {
      setDestinationSuggestions([]);
      setShowDestinationSuggestions(false);
    }
  };

  const swapAirports = () => {
    setFormData(prev => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const searchParams = {
      ...formData,
      departureDate: formData.departureDate.toISOString().split('T')[0],
      returnDate: !isOneWay && formData.returnDate 
        ? formData.returnDate.toISOString().split('T')[0] 
        : undefined,
      adults: formData.passengers.adults,
      children: formData.passengers.children,
      infants: formData.passengers.infants
    };
    
    console.log('Submitting search:', searchParams);
    onSearch(searchParams);
  };

  const totalPassengers = formData.passengers.adults + 
                         formData.passengers.children + 
                         formData.passengers.infants;

  const isFormValid = formData.origin && formData.destination && formData.departureDate;

  return (
    <div className="card p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Trip Type */}
        <div className="flex items-center space-x-4">
          <button
            type="button"
            onClick={() => setIsOneWay(false)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              !isOneWay 
                ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Round Trip
          </button>
          <button
            type="button"
            onClick={() => setIsOneWay(true)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              isOneWay 
                ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            One Way
          </button>
        </div>

        {/* Airports */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {/* Origin */}
          <div className="relative" ref={originRef}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaPlaneDeparture className="inline mr-2 text-gray-500" />
              From
            </label>
            <div className="relative">
              <input
                type="text"
                name="origin"
                value={formData.origin}
                onChange={handleInputChange}
                onFocus={() => {
                  if (formData.origin.length >= 2 && originSuggestions.length > 0) {
                    setShowOriginSuggestions(true);
                  }
                }}
                placeholder="City or airport (e.g., JFK)"
                className="input pl-10"
                required
                autoComplete="off"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <FaPlaneDeparture className="h-4 w-4 text-gray-400" />
              </div>
              {isLoadingOrigin && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                </div>
              )}
            </div>
            
            {showOriginSuggestions && originSuggestions.length > 0 && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                {originSuggestions.map((airport, index) => (
                  <button
                    type="button"
                    key={`${airport.iataCode}-${index}`}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                    onClick={() => handleAirportSelect(airport, 'origin')}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium">
                          {airport.name} <span className="text-blue-600">({airport.iataCode})</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {airport.city}, {airport.country}
                        </div>
                      </div>
                      <div className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded ml-2">
                        {airport.type.toLowerCase()}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={swapAirports}
              className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
              title="Swap airports"
            >
              <FaExchangeAlt className="text-gray-600" />
            </button>
          </div>

          {/* Destination */}
          <div className="relative" ref={destinationRef}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaPlaneArrival className="inline mr-2 text-gray-500" />
              To
            </label>
            <div className="relative">
              <input
                type="text"
                name="destination"
                value={formData.destination}
                onChange={handleInputChange}
                onFocus={() => {
                  if (formData.destination.length >= 2 && destinationSuggestions.length > 0) {
                    setShowDestinationSuggestions(true);
                  }
                }}
                placeholder="City or airport (e.g., LAX)"
                className="input pl-10"
                required
                autoComplete="off"
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <FaPlaneArrival className="h-4 w-4 text-gray-400" />
              </div>
              {isLoadingDestination && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                </div>
              )}
            </div>
            
            {showDestinationSuggestions && destinationSuggestions.length > 0 && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                {destinationSuggestions.map((airport, index) => (
                  <button
                    type="button"
                    key={`${airport.iataCode}-${index}`}
                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                    onClick={() => handleAirportSelect(airport, 'destination')}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium">
                          {airport.name} <span className="text-blue-600">({airport.iataCode})</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {airport.city}, {airport.country}
                        </div>
                      </div>
                      <div className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded ml-2">
                        {airport.type.toLowerCase()}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dates and Travel Class */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Departure Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FaCalendarAlt className="inline mr-2 text-gray-500" />
              Departure
            </label>
            <DatePicker
              selected={formData.departureDate}
              onChange={(date) => setFormData(prev => ({ ...prev, departureDate: date }))}
              minDate={new Date()}
              className="w-full"
              placeholderText="Select date"
              required
            />
          </div>

          {/* Return Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Return {!isOneWay && <span className="text-gray-400">(Optional)</span>}
            </label>
            <DatePicker
              selected={formData.returnDate}
              onChange={(date) => setFormData(prev => ({ ...prev, returnDate: date }))}
              minDate={formData.departureDate}
              className="w-full"
              placeholderText={isOneWay ? "One-way trip" : "Select return date"}
              disabled={isOneWay}
            />
          </div>

          {/* Travel Class */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Class
            </label>
            <select
              name="travelClass"
              value={formData.travelClass}
              onChange={handleInputChange}
              className="input"
            >
              <option value="ECONOMY">Economy</option>
              <option value="PREMIUM_ECONOMY">Premium Economy</option>
              <option value="BUSINESS">Business</option>
              <option value="FIRST">First Class</option>
            </select>
          </div>
        </div>

        {/* Passengers and Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Passengers */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <FaUsers className="inline mr-2" />
              Passengers <span className="text-blue-600">({totalPassengers})</span>
            </label>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="flex items-center mb-2">
                  <FaUser className="mr-2 text-gray-500" />
                  <span className="text-sm font-medium">Adults</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handlePassengerChange('adults', Math.max(1, formData.passengers.adults - 1))}
                    className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                    disabled={formData.passengers.adults <= 1}
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-medium">{formData.passengers.adults}</span>
                  <button
                    type="button"
                    onClick={() => handlePassengerChange('adults', formData.passengers.adults + 1)}
                    className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                    disabled={formData.passengers.adults >= 9}
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center mb-2">
                  <FaChild className="mr-2 text-gray-500" />
                  <span className="text-sm font-medium">Children</span>
                  <span className="text-xs text-gray-500 ml-1">(2-11)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handlePassengerChange('children', Math.max(0, formData.passengers.children - 1))}
                    className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                    disabled={formData.passengers.children <= 0}
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-medium">{formData.passengers.children}</span>
                  <button
                    type="button"
                    onClick={() => handlePassengerChange('children', formData.passengers.children + 1)}
                    className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                    disabled={formData.passengers.children >= 9}
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center mb-2">
                  <FaBaby className="mr-2 text-gray-500" />
                  <span className="text-sm font-medium">Infants</span>
                  <span className="text-xs text-gray-500 ml-1">(0-2)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handlePassengerChange('infants', Math.max(0, formData.passengers.infants - 1))}
                    className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                    disabled={formData.passengers.infants <= 0}
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-medium">{formData.passengers.infants}</span>
                  <button
                    type="button"
                    onClick={() => handlePassengerChange('infants', formData.passengers.infants + 1)}
                    className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded hover:bg-gray-300"
                    disabled={formData.passengers.infants >= 9}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="flex flex-col justify-center">
            <label className="inline-flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                name="nonStop"
                checked={formData.nonStop}
                onChange={handleInputChange}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Direct flights only</span>
            </label>
            <p className="text-xs text-gray-500 mt-2">
              Show only non-stop flights
            </p>
          </div>
        </div>

        {/* Search Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={!isFormValid || isLoading}
            className="btn-primary w-full py-4 text-lg flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Searching...
              </>
            ) : (
              <>
                <FaSearch className="mr-3" />
                Search Flights
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SearchForm;