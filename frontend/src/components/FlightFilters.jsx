import React, { useState, useEffect } from 'react';
import { 
  FaFilter, 
  FaDollarSign, 
  FaPlane, 
  FaClock,
  FaTimes,
  FaCheck
} from 'react-icons/fa';

const FlightFilters = ({ flights, filters, onFilterChange }) => {
  const [localFilters, setLocalFilters] = useState(filters);
  const [airlines, setAirlines] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });

  // Extract unique airlines from flights
  useEffect(() => {
    if (flights && flights.length > 0) {
      const airlineSet = new Set();
      flights.forEach(flight => {
        flight.validatingAirlineCodes?.forEach(code => airlineSet.add(code));
        flight.itineraries?.forEach(itinerary => {
          itinerary.segments?.forEach(segment => {
            if (segment.carrierCode) airlineSet.add(segment.carrierCode);
          });
        });
      });
      
      const airlineList = Array.from(airlineSet).map(code => ({
        code,
        name: code, // In real app, you'd map to airline names
        count: flights.filter(f => 
          f.validatingAirlineCodes?.includes(code) ||
          f.itineraries?.some(it => 
            it.segments?.some(seg => seg.carrierCode === code)
          )
        ).length
      }));
      
      setAirlines(airlineList);
      
      // Calculate price range
      const prices = flights.map(f => parseFloat(f.price.total));
      setPriceRange({
        min: Math.min(...prices),
        max: Math.max(...prices)
      });
      
      // Update local filters with calculated max
      setLocalFilters(prev => ({
        ...prev,
        maxPrice: Math.max(...prices)
      }));
    }
  }, [flights]);

  // Calculate stats
  const calculateStats = () => {
    if (!flights || flights.length === 0) {
      return { direct: 0, oneStop: 0, multiStop: 0, avgDuration: 0 };
    }

    let direct = 0;
    let oneStop = 0;
    let multiStop = 0;
    let totalDuration = 0;

    flights.forEach(flight => {
      const stops = flight.itineraries?.[0]?.segments?.length - 1 || 0;
      if (stops === 0) direct++;
      else if (stops === 1) oneStop++;
      else multiStop++;

      // Calculate duration
      flight.itineraries?.[0]?.segments?.forEach(segment => {
        const match = segment.duration?.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
        if (match) {
          const hours = parseInt(match[1] || 0);
          const minutes = parseInt(match[2] || 0);
          totalDuration += hours * 60 + minutes;
        }
      });
    });

    return {
      direct,
      oneStop,
      multiStop,
      avgDuration: Math.round(totalDuration / flights.length)
    };
  };

  const stats = calculateStats();

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handlePriceChange = (min, max) => {
    const newFilters = { 
      ...localFilters, 
      minPrice: min,
      maxPrice: max
    };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleAirlineToggle = (airlineCode) => {
    const currentAirlines = localFilters.airlines || [];
    const newAirlines = currentAirlines.includes(airlineCode)
      ? currentAirlines.filter(code => code !== airlineCode)
      : [...currentAirlines, airlineCode];
    
    handleFilterChange('airlines', newAirlines);
  };

  const handleStopsChange = (stops) => {
    const currentStops = localFilters.stops || [];
    const newStops = currentStops.includes(stops)
      ? currentStops.filter(s => s !== stops)
      : [...currentStops, stops];
    
    handleFilterChange('stops', newStops);
  };

  const handleDurationChange = (maxHours) => {
    handleFilterChange('maxDuration', maxHours);
  };

  const clearAllFilters = () => {
    const clearedFilters = {
      minPrice: priceRange.min,
      maxPrice: priceRange.max,
      airlines: [],
      stops: [],
      maxDuration: 24,
      sortBy: 'price',
      sortOrder: 'asc'
    };
    setLocalFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  const activeFilterCount = [
    localFilters.airlines?.length || 0,
    localFilters.stops?.length || 0,
    localFilters.maxDuration !== 24 ? 1 : 0,
    (localFilters.minPrice !== priceRange.min || localFilters.maxPrice !== priceRange.max) ? 1 : 0
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="card p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <FaFilter className="h-5 w-5 text-blue-600 mr-2" />
          <h3 className="text-lg font-bold text-gray-800">Filters</h3>
          {activeFilterCount > 0 && (
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
              {activeFilterCount} active
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-gray-600 hover:text-gray-800 flex items-center"
          >
            <FaTimes className="h-3 w-3 mr-1" />
            Clear all
          </button>
        )}
      </div>

      {/* Price Range */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <FaDollarSign className="h-4 w-4 text-gray-500 mr-2" />
            <h4 className="font-medium text-gray-700">Price Range</h4>
          </div>
          <span className="text-sm text-gray-600">
            ${localFilters.minPrice?.toFixed(0) || priceRange.min.toFixed(0)} - 
            ${localFilters.maxPrice?.toFixed(0) || priceRange.max.toFixed(0)}
          </span>
        </div>
        <div className="px-2">
          <input
            type="range"
            min={priceRange.min}
            max={priceRange.max}
            value={localFilters.minPrice || priceRange.min}
            onChange={(e) => handlePriceChange(parseFloat(e.target.value), localFilters.maxPrice || priceRange.max)}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between mt-1">
            <span className="text-xs text-gray-500">${priceRange.min.toFixed(0)}</span>
            <span className="text-xs text-gray-500">${priceRange.max.toFixed(0)}</span>
          </div>
        </div>
      </div>

      {/* Stops */}
      <div className="mb-6">
        <div className="flex items-center mb-3">
          <FaPlane className="h-4 w-4 text-gray-500 mr-2" />
          <h4 className="font-medium text-gray-700">Stops</h4>
        </div>
        <div className="space-y-2">
          {[
            { value: 0, label: 'Direct', count: stats.direct },
            { value: 1, label: '1 stop', count: stats.oneStop },
            { value: 2, label: '2+ stops', count: stats.multiStop }
          ].map((stop) => (
            <button
              key={stop.value}
              onClick={() => handleStopsChange(stop.value)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                (localFilters.stops || []).includes(stop.value)
                  ? 'bg-blue-100 text-blue-700 border border-blue-300'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
              }`}
              disabled={stop.count === 0}
            >
              <div className="flex items-center">
                {(localFilters.stops || []).includes(stop.value) ? (
                  <FaCheck className="h-4 w-4 mr-2" />
                ) : (
                  <div className="h-4 w-4 mr-2 border border-gray-300 rounded" />
                )}
                <span>{stop.label}</span>
              </div>
              <span className="text-sm text-gray-500">{stop.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Duration */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <FaClock className="h-4 w-4 text-gray-500 mr-2" />
            <h4 className="font-medium text-gray-700">Max Duration</h4>
          </div>
          <span className="text-sm text-gray-600">
            {localFilters.maxDuration || 24}h
          </span>
        </div>
        <div className="px-2">
          <input
            type="range"
            min="1"
            max="24"
            step="1"
            value={localFilters.maxDuration || 24}
            onChange={(e) => handleDurationChange(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between mt-1">
            <span className="text-xs text-gray-500">1h</span>
            <span className="text-xs text-gray-500">24h</span>
          </div>
        </div>
      </div>

      {/* Airlines */}
      {airlines.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-gray-700">Airlines</h4>
            <span className="text-sm text-gray-600">{airlines.length} airlines</span>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {airlines.map((airline) => (
              <button
                key={airline.code}
                onClick={() => handleAirlineToggle(airline.code)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                  (localFilters.airlines || []).includes(airline.code)
                    ? 'bg-blue-100 text-blue-700 border border-blue-300'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center">
                  {(localFilters.airlines || []).includes(airline.code) ? (
                    <FaCheck className="h-4 w-4 mr-2" />
                  ) : (
                    <div className="h-4 w-4 mr-2 border border-gray-300 rounded" />
                  )}
                  <span>{airline.code} {airline.name !== airline.code && `(${airline.name})`}</span>
                </div>
                <span className="text-sm text-gray-500">{airline.count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sort Options */}
      <div>
        <h4 className="font-medium text-gray-700 mb-3">Sort by</h4>
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: 'price', label: 'Price' },
            { value: 'duration', label: 'Duration' },
            { value: 'departure', label: 'Departure' },
            { value: 'stops', label: 'Stops' }
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => handleFilterChange('sortBy', option.value)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                localFilters.sortBy === option.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="flex space-x-2 mt-3">
          <button
            onClick={() => handleFilterChange('sortOrder', 'asc')}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              localFilters.sortOrder === 'asc'
                ? 'bg-blue-100 text-blue-700 border border-blue-300'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Ascending
          </button>
          <button
            onClick={() => handleFilterChange('sortOrder', 'desc')}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              localFilters.sortOrder === 'desc'
                ? 'bg-blue-100 text-blue-700 border border-blue-300'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Descending
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="font-medium text-gray-700 mb-2">Search Summary</h4>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-50 p-2 rounded">
            <div className="text-gray-600">Total Flights</div>
            <div className="font-bold">{flights?.length || 0}</div>
          </div>
          <div className="bg-gray-50 p-2 rounded">
            <div className="text-gray-600">Avg Duration</div>
            <div className="font-bold">{Math.floor(stats.avgDuration / 60)}h {stats.avgDuration % 60}m</div>
          </div>
          <div className="bg-gray-50 p-2 rounded">
            <div className="text-gray-600">Direct Flights</div>
            <div className="font-bold">{stats.direct}</div>
          </div>
          <div className="bg-gray-50 p-2 rounded">
            <div className="text-gray-600">Price Range</div>
            <div className="font-bold">
              ${priceRange.min.toFixed(0)}-${priceRange.max.toFixed(0)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightFilters;