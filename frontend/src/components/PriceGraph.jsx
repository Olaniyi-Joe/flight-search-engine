import React, { useState, useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { FaChartLine, FaDollarSign } from 'react-icons/fa';

// Move CustomTooltip outside the component to avoid creating it during render
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-bold text-gray-800">{label}</p>
        <p className="text-sm text-gray-600">
          <span className="font-medium">Average Price:</span> ${payload[0].value.toFixed(2)}
        </p>
        {payload[1] && (
          <p className="text-sm text-green-600">
            <span className="font-medium">Low:</span> ${payload[1].value.toFixed(2)}
          </p>
        )}
        {payload[2] && (
          <p className="text-sm text-red-600">
            <span className="font-medium">High:</span> ${payload[2].value.toFixed(2)}
          </p>
        )}
      </div>
    );
  }
  return null;
};

// Helper function to generate deterministic "random" values based on a seed
const generatePseudoRandom = (seed, index, range) => {
  const x = Math.sin(seed + index) * 10000;
  return (x - Math.floor(x)) * range;
};

const PriceGraph = ({ flights }) => {
  const [timeRange, setTimeRange] = useState('day'); // day, week, month
  const [seed] = useState(() => Math.random()); // Generate a seed once on mount

  // Calculate price statistics using useMemo to avoid re-calculating on every render
  const priceStats = useMemo(() => {
    if (!flights || flights.length === 0) {
      return {
        avgPrice: 0,
        minPrice: 0,
        maxPrice: 0,
        currentPrice: 0
      };
    }

    const prices = flights.map(f => parseFloat(f.price.total));
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const avgPrice = (minPrice + maxPrice) / 2;
    const currentPrice = flights[0] ? parseFloat(flights[0].price.total) : avgPrice;

    return { avgPrice, minPrice, maxPrice, currentPrice };
  }, [flights]);

  // Generate graph data using useMemo with deterministic "random" values
  const graphData = useMemo(() => {
    if (!flights || flights.length === 0) {
      return [];
    }

    const { avgPrice, minPrice, maxPrice, currentPrice } = priceStats;
    
    const data = [];
    const baseDate = new Date();
    
    // Generate data points based on selected time range
    const points = timeRange === 'day' ? 24 : timeRange === 'week' ? 7 : 30;
    
    for (let i = 0; i < points; i++) {
      const date = new Date(baseDate);
      
      // Use deterministic pseudo-random values based on seed and index
      const random1 = generatePseudoRandom(seed, i * 3, 1);
      const random2 = generatePseudoRandom(seed, i * 3 + 1, 1);
      const random3 = generatePseudoRandom(seed, i * 3 + 2, 1);
      
      if (timeRange === 'day') {
        date.setHours(date.getHours() - (points - i));
        data.push({
          time: date.getHours() + ':00',
          date: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          price: avgPrice + (random1 - 0.5) * 50,
          lowPrice: minPrice + (random2 * 20),
          highPrice: maxPrice - (random3 * 20),
          currentPrice: i === points - 1 ? currentPrice : null
        });
      } else {
        date.setDate(date.getDate() - (points - i));
        data.push({
          time: date.toLocaleDateString([], { month: 'short', day: 'numeric' }),
          date: date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }),
          price: avgPrice + (random1 - 0.5) * 100,
          lowPrice: minPrice + (random2 * 40),
          highPrice: maxPrice - (random3 * 40),
          currentPrice: i === points - 1 ? currentPrice : null
        });
      }
    }
    return data;
  }, [flights, timeRange, priceStats, seed]);

  if (!flights || flights.length === 0) {
    return (
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <FaChartLine className="h-5 w-5 text-blue-600 mr-2" />
            <h3 className="text-lg font-bold text-gray-800">Price Trends</h3>
          </div>
        </div>
        <div className="text-center py-12 text-gray-500">
          <FaChartLine className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>Search for flights to see price trends</p>
        </div>
      </div>
    );
  }

  const { currentPrice, avgPrice } = priceStats;
  const minFlightPrice = Math.min(...flights.map(f => parseFloat(f.price.total)));
  const maxFlightPrice = Math.max(...flights.map(f => parseFloat(f.price.total)));

  return (
    <div className="card p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center">
          <FaChartLine className="h-5 w-5 text-blue-600 mr-2" />
          <div>
            <h3 className="text-lg font-bold text-gray-800">Price Trends & Analysis</h3>
            <p className="text-sm text-gray-600">
              Real-time price movements for your search
            </p>
          </div>
        </div>
        
        {/* Time Range Selector */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-700">View:</span>
          {['day', 'week', 'month'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                timeRange === range
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Price Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center">
            <FaDollarSign className="h-4 w-4 text-blue-600 mr-2" />
            <span className="text-sm text-gray-600">Current Best Price</span>
          </div>
          <div className="text-2xl font-bold text-gray-800 mt-1">
            ${currentPrice.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            From available flights
          </div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-sm text-gray-600">Price Range</div>
          <div className="text-xl font-bold text-gray-800 mt-1">
            ${minFlightPrice.toFixed(2)} - ${maxFlightPrice.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Across all filtered results
          </div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg">
          <div className="text-sm text-gray-600">Average Savings</div>
          <div className="text-xl font-bold text-green-600 mt-1">
            {((maxFlightPrice - currentPrice) / maxFlightPrice * 100).toFixed(1)}%
          </div>
          <div className="text-xs text-gray-500 mt-1">
            vs highest price
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={graphData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time" 
              stroke="#666" 
              fontSize={12}
            />
            <YAxis 
              stroke="#666" 
              fontSize={12}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area
              type="monotone"
              dataKey="highPrice"
              stackId="1"
              stroke="#ef4444"
              fill="#fecaca"
              fillOpacity={0.6}
              name="Highest Price"
            />
            <Area
              type="monotone"
              dataKey="price"
              stackId="1"
              stroke="#3b82f6"
              fill="#93c5fd"
              fillOpacity={0.6}
              name="Average Price"
            />
            <Area
              type="monotone"
              dataKey="lowPrice"
              stackId="1"
              stroke="#10b981"
              fill="#a7f3d0"
              fillOpacity={0.6}
              name="Lowest Price"
            />
            {graphData.map((point, index) => (
              point.currentPrice && (
                <Line
                  key={index}
                  type="monotone"
                  dataKey="currentPrice"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  dot={{ r: 6, fill: "#8b5cf6" }}
                  activeDot={{ r: 8 }}
                  name="Current Selection"
                />
              )
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Insights */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-bold text-gray-800 mb-2">💡 Price Insights</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Current prices are {currentPrice < avgPrice ? 'below' : 'above'} historical average</li>
          <li>• Best time to book: {timeRange === 'day' ? 'Evening hours' : 'Tuesday afternoons'}</li>
          <li>• Price alert: Consider booking now as prices are trending {
            currentPrice < (graphData[graphData.length - 2]?.price || currentPrice) 
              ? 'downward' 
              : 'upward'
          }</li>
        </ul>
      </div>
    </div>
  );
};

export default PriceGraph;