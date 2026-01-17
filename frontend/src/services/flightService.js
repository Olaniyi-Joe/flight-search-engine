import { flightApi } from './api';

class FlightService {
  // Search flights with validation
  async searchFlights(searchParams) {
    try {
      const response = await flightApi.searchFlights(searchParams);
      return {
        success: true,
        data: response.data.data || [],
        meta: response.data.meta || {},
        dictionaries: response.data.dictionaries || {}
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Failed to search flights',
        details: error.response?.data
      };
    }
  }

  // Search airports with caching
  async searchAirports(keyword) {
    if (!keyword || keyword.length < 2) {
      return { success: true, data: [] };
    }

    try {
      const response = await flightApi.searchAirports(keyword);
      return {
        success: true,
        data: response.data.data || []
      };
    } catch (error) {
      console.error('Airport search failed:', error);
      return {
        success: false,
        data: [],
        error: 'Failed to search airports'
      };
    }
  }

  // Check API health
  async checkHealth() {
    try {
      const response = await flightApi.health();
      return {
        success: true,
        status: response.data.status,
        message: response.data.message
      };
    } catch {
      return {
        success: false,
        error: 'Backend server is not responding'
      };
    }
  }
}

export default new FlightService();