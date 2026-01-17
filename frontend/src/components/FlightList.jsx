import React, { useState } from 'react';
import { FaFilter, FaSortAmountDown, FaSortAmountUp, FaPlane } from 'react-icons/fa';
import FlightCard from './FlightCard';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

const FlightList = ({ 
  flights = [], 
  loading = false, 
  error = null,
  onRetry,
  onSelectFlight 
}) => {
  const [sortBy, setSortBy] = useState('price'); // price, duration, departure
  const [sortOrder, setSortOrder] = useState('asc'); // asc, desc

  // Handle loading state
  if (loading) {
    return (
      <div className="py-12">
        <LoadingSpinner size="lg" text="Searching for flights..." />
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <ErrorMessage
        title="Failed to load flights"
        message={error}
        onRetry={onRetry}
      />
    );
  }

  // Handle empty state
  if (!flights || flights.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-block p-6 bg-gray-100 rounded-full mb-4">
          <FaPlane className="h-12 w-12 text-gray-400" />
        </div>
        <h3 className="text-2xl font-bold text-gray-700 mb-2">No flights found</h3>
        <p className="text-gray-500 mb-6">Try adjusting your search criteria</p>
      </div>
    );
  }

  // Sort flights
  const sortedFlights = [...flights].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'price':
        comparison = parseFloat(a.price.total) - parseFloat(b.price.total);
        break;
      case 'duration': {
        const durA = a.itineraries[0].segments.reduce((total, seg) => {
          const match = seg.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
          const hours = parseInt(match[1] || 0);
          const minutes = parseInt(match[2] || 0);
          return total + hours * 60 + minutes;
        }, 0);
        const durB = b.itineraries[0].segments.reduce((total, seg) => {
          const match = seg.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
          const hours = parseInt(match[1] || 0);
          const minutes = parseInt(match[2] || 0);
          return total + hours * 60 + minutes;
        }, 0);
        comparison = durA - durB;
        break;
      }
      case 'departure':
        comparison = new Date(a.itineraries[0].segments[0].departure.at) - 
                     new Date(b.itineraries[0].segments[0].departure.at);
        break;
      default:
        comparison = 0;
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleSort = (criteria) => {
    if (sortBy === criteria) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(criteria);
      setSortOrder('asc');
    }
  };

  const handleFlightSelect = (flight) => {
    if (onSelectFlight) {
      onSelectFlight(flight);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {flights.length} Flight{flights.length !== 1 ? 's' : ''} Found
          </h2>
          <p className="text-gray-600">Sorted by {sortBy} ({sortOrder})</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Sort buttons */}
          <div className="flex items-center space-x-2">
            {['price', 'duration', 'departure'].map((option) => (
              <button
                key={option}
                onClick={() => handleSort(option)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center ${
                  sortBy === option
                    ? 'bg-blue-100 text-blue-700 border border-blue-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {option.charAt(0).toUpperCase() + option.slice(1)}
                {sortBy === option && (
                  sortOrder === 'asc' ? 
                  <FaSortAmountDown className="ml-1 h-4 w-4" /> : 
                  <FaSortAmountUp className="ml-1 h-4 w-4" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Flight Cards */}
      <div className="space-y-4">
        {sortedFlights.map((flight, index) => (
          <FlightCard
            key={index}
            flight={flight}
            onSelect={handleFlightSelect}
          />
        ))}
      </div>
    </div>
  );
};

export default FlightList;