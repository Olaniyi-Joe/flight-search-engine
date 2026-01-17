import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token if needed
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.message);
    } else {
      // Something else happened
      console.error('Request Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// API endpoints
export const flightApi = {
  // Health check
  health: () => api.get('/health'),
  
  // Search flights
  searchFlights: (params) => api.get('/flights/search', { params }),
  
  // Airport autocomplete
  searchAirports: (keyword) => api.get('/airports/autocomplete', { 
    params: { keyword } 
  }),
  
  // Get debug token
  getToken: () => api.get('/debug/token'),
};

export default api;