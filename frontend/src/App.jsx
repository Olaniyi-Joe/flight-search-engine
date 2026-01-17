import React, { useState, useEffect, useCallback } from 'react';
import { FaPlane, FaSearch, FaShieldAlt, FaFilter, FaChartLine } from 'react-icons/fa';
import SearchForm from './components/SearchForm';
import FlightList from './components/FlightList';
import FlightFilters from './components/FlightFilters';
import PriceGraph from './components/PriceGraph';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import flightService from './services/flightService';

function App() {
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [apiHealth, setApiHealth] = useState(null);
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 10000,
    airlines: [],
    stops: [],
    maxDuration: 24,
    sortBy: 'price',
    sortOrder: 'asc'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showGraph, setShowGraph] = useState(true);

  // Check API health on mount
  useEffect(() => {
    const checkHealth = async () => {
      const health = await flightService.checkHealth();
      setApiHealth(health);
    };
    checkHealth();
  }, []);

  // Apply filters to flights
  const applyFilters = useCallback((flightsList, currentFilters) => {
    if (!flightsList || flightsList.length === 0) return [];

    return flightsList.filter(flight => {
      // Price filter
      const price = parseFloat(flight.price.total);
      if (price < currentFilters.minPrice || price > currentFilters.maxPrice) {
        return false;
      }

      // Airline filter
      if (currentFilters.airlines.length > 0) {
        const flightAirlines = [
          ...(flight.validatingAirlineCodes || []),
          ...(flight.itineraries?.[0]?.segments?.map(s => s.carrierCode) || [])
        ];
        if (!flightAirlines.some(airline => currentFilters.airlines.includes(airline))) {
          return false;
        }
      }

      // Stops filter
      if (currentFilters.stops.length > 0) {
        const stops = (flight.itineraries?.[0]?.segments?.length || 1) - 1;
        if (!currentFilters.stops.includes(stops >= 2 ? 2 : stops)) {
          return false;
        }
      }

      // Duration filter
      if (currentFilters.maxDuration < 24) {
        let totalMinutes = 0;
        flight.itineraries?.[0]?.segments?.forEach(segment => {
          const match = segment.duration?.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
          if (match) {
            const hours = parseInt(match[1] || 0);
            const minutes = parseInt(match[2] || 0);
            totalMinutes += hours * 60 + minutes;
          }
        });
        const totalHours = totalMinutes / 60;
        if (totalHours > currentFilters.maxDuration) {
          return false;
        }
      }

      return true;
    });
  }, []);

  // Handle filter changes
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  // Update filtered flights when flights or filters change
  useEffect(() => {
    if (flights.length > 0) {
      const filtered = applyFilters(flights, filters);
      setFilteredFlights(filtered);
    } else {
      setFilteredFlights([]);
    }
  }, [flights, filters, applyFilters]);

  const handleSearch = async (searchParams) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await flightService.searchFlights(searchParams);
      
      if (result.success) {
        setFlights(result.data);
        
        // Update price range in filters
        if (result.data.length > 0) {
          const prices = result.data.map(f => parseFloat(f.price.total));
          setFilters(prev => ({
            ...prev,
            minPrice: Math.min(...prices),
            maxPrice: Math.max(...prices)
          }));
        }
      } else {
        setError(result.error || 'Failed to search flights');
        setFlights([]);
        setFilteredFlights([]);
      }
    } catch {
      setError('An error occurred while searching flights');
      setFlights([]);
      setFilteredFlights([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
  };

  const handleSelectFlight = (flight) => {
    console.log('Selected flight:', flight);
    alert(`Selected flight: ${flight.id}\nPrice: ${flight.price.total} ${flight.price.currency}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FaPlane className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800">FlightSearch</h1>
                <p className="text-gray-600 text-sm md:text-base">Find the best flights for your journey</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {apiHealth && (
                <div className={`hidden md:flex items-center px-3 py-1 rounded-full text-sm ${
                  apiHealth.success 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  <FaShieldAlt className="h-4 w-4 mr-2" />
                  {apiHealth.success ? 'API Connected' : 'API Disconnected'}
                </div>
              )}
              <div className="text-sm text-gray-500 hidden md:block">
                Powered by Amadeus API
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Controls */}
      <div className="md:hidden bg-white border-b sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 py-2">
          <div className="flex space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex-1 flex items-center justify-center px-4 py-2 rounded-lg ${
                showFilters 
                  ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              <FaFilter className="h-4 w-4 mr-2" />
              Filters
            </button>
            <button
              onClick={() => setShowGraph(!showGraph)}
              className={`flex-1 flex items-center justify-center px-4 py-2 rounded-lg ${
                showGraph 
                  ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              <FaChartLine className="h-4 w-4 mr-2" />
              Graph
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Search Form */}
        <div className="mb-8">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Find Your Perfect Flight</h2>
            <p className="text-gray-600">Search and compare flights from hundreds of airlines</p>
          </div>
          <SearchForm 
            onSearch={handleSearch} 
            isLoading={loading}
          />
        </div>

        {/* Results Section */}
        {loading ? (
          <div className="py-12">
            <LoadingSpinner size="lg" text="Searching for flights..." />
          </div>
        ) : error ? (
          <div className="mb-6">
            <ErrorMessage 
              title="Search Failed" 
              message={error} 
              onRetry={handleRetry}
            />
          </div>
        ) : flights.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters - Desktop */}
            <div className={`lg:block ${showFilters ? 'block' : 'hidden'}`}>
              <div className="sticky top-24">
                <FlightFilters 
                  flights={flights}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 space-y-6">
              {/* Price Graph */}
              {(showGraph || window.innerWidth >= 1024) && (
                <PriceGraph flights={filteredFlights} />
              )}

              {/* Results Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {filteredFlights.length} Flight{filteredFlights.length !== 1 ? 's' : ''} Found
                  </h2>
                  <p className="text-gray-600">
                    {filteredFlights.length !== flights.length && 
                      `Filtered from ${flights.length} total flights`}
                  </p>
                </div>
                
                <div className="hidden md:flex items-center space-x-2">
                  <button
                    onClick={() => setShowGraph(!showGraph)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center ${
                      showGraph 
                        ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <FaChartLine className="h-4 w-4 mr-2" />
                    {showGraph ? 'Hide Graph' : 'Show Graph'}
                  </button>
                </div>
              </div>

              {/* Flight List */}
              <FlightList 
                flights={filteredFlights}
                loading={false}
                error={null}
                onRetry={handleRetry}
                onSelectFlight={handleSelectFlight}
              />
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="inline-block p-6 bg-blue-50 rounded-full mb-4">
              <FaSearch className="h-12 w-12 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">Ready to Fly?</h3>
            <p className="text-gray-500">
              Enter your travel details above to search for flights
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <FaPlane className="h-6 w-6" />
                <span className="text-xl font-bold">FlightSearch</span>
              </div>
              <p className="text-gray-400 text-sm">
                Your gateway to amazing journeys
              </p>
            </div>
            
            <div className="text-center md:text-right">
              <p className="mb-2">© 2024 FlightSearch Engine. All rights reserved.</p>
              <p className="text-gray-400 text-sm">
                This is a demo application using the Amadeus Self-Service API
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;