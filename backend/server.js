const express = require('express');
const cors = require('cors');  // REMOVE THIS DUPLICATE LINE LATER
const axios = require('axios');
require('dotenv').config();

const app = express();

// Middleware - REMOVE THE DUPLICATE "const cors = require('cors');" LINE FROM HERE
// Allow all origins in production, localhost in development
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      'http://localhost:3000',
      'https://flight-search-frontend-six.vercel.app', // You'll update this after frontend deployment
      'https://flight-search-frontend.vercel.app'      // Add this too
    ];
    
    if (allowedOrigins.indexOf(origin) !== -1 || origin.includes('vercel.app')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

// Cache for access token
let accessToken = null;
let tokenExpiry = null;

// Helper function to get Amadeus access token
async function getAmadeusToken() {
    try {
        // If token exists and is not expired, reuse it
        if (accessToken && tokenExpiry && Date.now() < tokenExpiry) {
            return accessToken;
        }

        console.log('Getting new Amadeus access token...');
        
        // Check if environment variables are loaded
        if (!process.env.AMADEUS_API_KEY || !process.env.AMADEUS_API_SECRET) {
            console.error('Missing Amadeus API credentials');
            throw new Error('Missing API credentials. Check Vercel environment variables.');
        }
        
        const response = await axios.post(
            'https://test.api.amadeus.com/v1/security/oauth2/token',
            new URLSearchParams({
                grant_type: 'client_credentials',
                client_id: process.env.AMADEUS_API_KEY,
                client_secret: process.env.AMADEUS_API_SECRET
            }),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        accessToken = response.data.access_token;
        // Set expiry 5 minutes before actual expiry for safety
        tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;
        
        console.log('Token obtained successfully');
        return accessToken;
    } catch (error) {
        console.error('Failed to get Amadeus token:', error.response?.data || error.message);
        throw error;
    }
}

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Flight Search API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Debug token endpoint
app.get('/api/debug/token', async (req, res) => {
    try {
        const token = await getAmadeusToken();
        res.json({
            success: true,
            token: token ? 'Token obtained successfully' : 'No token',
            expires_at: new Date(tokenExpiry).toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            hint: 'Check AMADEUS_API_KEY and AMADEUS_API_SECRET environment variables'
        });
    }
});

// Debug environment endpoint
app.get('/api/debug/env', (req, res) => {
    res.json({
        node_env: process.env.NODE_ENV,
        has_api_key: !!process.env.AMADEUS_API_KEY,
        has_api_secret: !!process.env.AMADEUS_API_SECRET,
        port: process.env.PORT
    });
});

// Flight search endpoint
app.get('/api/flights/search', async (req, res) => {
    try {
        const {
            origin,
            destination,
            departureDate,
            returnDate,
            adults = 1,
            children = 0,
            infants = 0,
            travelClass = 'ECONOMY',
            nonStop = false,
            maxPrice,
            currency = 'USD',
            maxResults = 10
        } = req.query;

        // Validate required parameters
        if (!origin || !destination || !departureDate) {
            return res.status(400).json({
                success: false,
                error: 'Missing required parameters: origin, destination, departureDate'
            });
        }

        // Get access token
        const token = await getAmadeusToken();

        // Build query parameters for Amadeus API
        const params = {
            originLocationCode: origin.toUpperCase(),
            destinationLocationCode: destination.toUpperCase(),
            departureDate: departureDate,
            adults: parseInt(adults),
            max: parseInt(maxResults)
        };

        // Add optional parameters
        if (returnDate) {
            params.returnDate = returnDate;
        }
        
        if (children > 0) {
            params.children = parseInt(children);
        }
        
        if (infants > 0) {
            params.infants = parseInt(infants);
        }
        
        if (travelClass && travelClass !== 'ANY') {
            params.travelClass = travelClass.toUpperCase();
        }
        
        if (nonStop === 'true') {
            params.nonStop = true;
        }
        
        if (maxPrice) {
            params.maxPrice = parseInt(maxPrice);
        }
        
        if (currency) {
            params.currencyCode = currency.toUpperCase();
        }

        console.log('Searching flights with params:', params);

        // Make request to Amadeus API
        const response = await axios.get(
            'https://test.api.amadeus.com/v2/shopping/flight-offers',
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                params: params
            }
        );

        res.json({
            success: true,
            data: response.data.data || [],
            meta: response.data.meta || {},
            dictionaries: response.data.dictionaries || {}
        });

    } catch (error) {
        console.error('Flight search error:', error.response?.data || error.message);
        
        const statusCode = error.response?.status || 500;
        const errorMessage = error.response?.data?.errors?.[0]?.detail || error.message;
        
        res.status(statusCode).json({
            success: false,
            error: errorMessage,
            details: error.response?.data
        });
    }
});

// Airport autocomplete endpoint
app.get('/api/airports/autocomplete', async (req, res) => {
    try {
        const { keyword } = req.query;
        
        if (!keyword || keyword.length < 2) {
            return res.json({
                success: true,
                data: []
            });
        }

        const token = await getAmadeusToken();

        const response = await axios.get(
            'https://test.api.amadeus.com/v1/reference-data/locations',
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                params: {
                    subType: 'AIRPORT,CITY',
                    keyword: keyword,
                    'page[limit]': 10
                }
            }
        );

        const airports = (response.data.data || [])
            .filter(location => location.iataCode)
            .map(location => ({
                name: location.name,
                iataCode: location.iataCode,
                city: location.address?.cityName || location.name,
                country: location.address?.countryName || '',
                type: location.subType
            }));

        res.json({
            success: true,
            data: airports
        });

    } catch (error) {
        console.error('Airport search error:', error.message);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Mock data endpoint for testing if API fails
app.get('/api/flights/mock', (req, res) => {
    const mockFlights = [
        {
            id: '1',
            price: { total: '299.99', currency: 'USD' },
            itineraries: [{
                segments: [{
                    departure: { iataCode: 'JFK', at: '2024-01-17T08:00:00' },
                    arrival: { iataCode: 'LAX', at: '2024-01-17T11:00:00' },
                    carrierCode: 'AA',
                    number: '123',
                    duration: 'PT5H',
                    aircraft: { code: '737' }
                }]
            }],
            travelerPricings: [{ fareDetailsBySegment: [{ cabin: 'ECONOMY', includedCheckedBags: { quantity: 1 } }] }],
            validatingAirlineCodes: ['AA']
        },
        {
            id: '2',
            price: { total: '349.99', currency: 'USD' },
            itineraries: [{
                segments: [{
                    departure: { iataCode: 'JFK', at: '2024-01-17T10:00:00' },
                    arrival: { iataCode: 'LAX', at: '2024-01-17T13:00:00' },
                    carrierCode: 'DL',
                    number: '456',
                    duration: 'PT6H',
                    aircraft: { code: 'A320' }
                }]
            }],
            travelerPricings: [{ fareDetailsBySegment: [{ cabin: 'ECONOMY', includedCheckedBags: { quantity: 2 } }] }],
            validatingAirlineCodes: ['DL']
        }
    ];
    
    res.json({
        success: true,
        data: mockFlights,
        meta: { count: mockFlights.length },
        dictionaries: {}
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found'
    });
});

// Start server - Vercel provides the PORT
const PORT = process.env.PORT || 3001;

// Only listen if not on Vercel (Vercel runs serverless functions)
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`🚀 Backend server running on http://localhost:${PORT}`);
        console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
    });
}

// Export for Vercel serverless
module.exports = app;