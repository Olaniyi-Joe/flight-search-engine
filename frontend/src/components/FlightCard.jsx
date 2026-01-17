import React from 'react';
import { FaPlane, FaClock, FaDollarSign, FaSuitcase, FaUser } from 'react-icons/fa';
import { 
  formatCurrency, 
  formatTime, 
  formatDuration,
  formatLayoverText,
  calculateTotalDuration 
} from '../utils/format';

const FlightCard = ({ flight, onSelect }) => {
  const firstItinerary = flight.itineraries[0];
  const firstSegment = firstItinerary.segments[0];
  const lastSegment = firstItinerary.segments[firstItinerary.segments.length - 1];
  const totalDuration = calculateTotalDuration(firstItinerary.segments);
  const layovers = formatLayoverText(firstItinerary.segments);

  const handleSelect = () => {
    if (onSelect) {
      onSelect(flight);
    }
  };

  return (
    <div 
      className="card p-6 hover:shadow-xl transition-shadow duration-300 cursor-pointer mb-4"
      onClick={handleSelect}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Flight Information */}
        <div className="lg:col-span-2">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center space-x-3 mb-1">
                <h3 className="text-xl font-bold">
                  {firstSegment.departure.iataCode} → {lastSegment.arrival.iataCode}
                </h3>
                <span className={`badge ${firstItinerary.segments.length === 1 ? 'badge-success' : 'badge-warning'}`}>
                  {layovers}
                </span>
              </div>
              <p className="text-gray-600">{flight.validatingAirlineCodes?.[0] || 'Multiple airlines'}</p>
            </div>
            
            <div className="text-right">
              <div className="text-sm text-gray-500 mb-1">Total Duration</div>
              <div className="flex items-center text-lg font-semibold">
                <FaClock className="h-5 w-5 text-gray-400 mr-2" />
                {totalDuration}
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="relative">
            {/* Connection line */}
            <div className="absolute left-0 top-1/2 w-full h-0.5 bg-gray-200 -translate-y-1/2"></div>
            
            <div className="flex justify-between relative z-10">
              {/* Departure */}
              <div className="text-center">
                <div className="bg-white p-2 rounded-full shadow-sm mb-2 inline-block">
                  <FaPlane className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <div className="font-bold text-lg">{formatTime(firstSegment.departure.at)}</div>
                  <div className="text-sm text-gray-600">{firstSegment.departure.iataCode}</div>
                </div>
              </div>
              
              {/* Flight info */}
              <div className="text-center self-center">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <FaPlane className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-600">{layovers}</span>
                </div>
                <div className="text-sm text-gray-500">{totalDuration}</div>
              </div>
              
              {/* Arrival */}
              <div className="text-center">
                <div className="bg-white p-2 rounded-full shadow-sm mb-2 inline-block">
                  <FaPlane className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <div className="font-bold text-lg">{formatTime(lastSegment.arrival.at)}</div>
                  <div className="text-sm text-gray-600">{lastSegment.arrival.iataCode}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Segments Details */}
          <div className="mt-6 space-y-3">
            {firstItinerary.segments.map((segment, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium">
                    {segment.departure.iataCode} → {segment.arrival.iataCode}
                  </div>
                  <div className="text-sm text-gray-600">
                    {segment.carrierCode} {segment.number} • {formatDuration(segment.duration)}
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  {segment.aircraft?.code || 'N/A'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Price and Actions */}
        <div className="border-t lg:border-t-0 lg:border-l pt-6 lg:pt-0 lg:pl-6">
          <div className="space-y-4">
            {/* Price */}
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-1">
                {formatCurrency(flight.price.total, flight.price.currency)}
              </div>
              <div className="text-sm text-gray-500">
                per passenger
              </div>
            </div>

            {/* Features */}
            <div className="space-y-3">
              <div className="flex items-center text-sm">
                <FaUser className="h-4 w-4 text-gray-400 mr-3 flex-shrink-0" />
                <span>
                  {flight.travelerPricings?.length || 1} traveler{flight.travelerPricings?.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex items-center text-sm">
                <FaSuitcase className="h-4 w-4 text-gray-400 mr-3 flex-shrink-0" />
                <span>
                  {flight.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.includedCheckedBags?.quantity || 0} bag(s) included
                </span>
              </div>
              <div className="flex items-center text-sm">
                <FaDollarSign className="h-4 w-4 text-gray-400 mr-3 flex-shrink-0" />
                <span className="text-green-600 font-medium">
                  {flight.numberOfBookableSeats || 'Few'} seats left
                </span>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleSelect}
              className="btn-primary w-full py-3 flex items-center justify-center"
            >
              Select Flight
            </button>

            {/* Additional Info */}
            <div className="text-xs text-gray-400 pt-4 border-t">
              <div className="flex justify-between">
                <span>Last ticketing:</span>
                <span>{flight.lastTicketingDate}</span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Class:</span>
                <span>{flight.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.cabin || 'Economy'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightCard;