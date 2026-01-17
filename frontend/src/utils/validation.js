// Validate airport code (IATA code)
export const isValidAirportCode = (code) => {
  return /^[A-Z]{3}$/.test(code);
};

// Validate date format YYYY-MM-DD
export const isValidDate = (dateString) => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

// Validate future date
export const isFutureDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
};

// Validate search form
export const validateSearchForm = (formData) => {
  const errors = {};
  
  if (!formData.origin || !isValidAirportCode(formData.origin.toUpperCase())) {
    errors.origin = 'Please enter a valid 3-letter airport code';
  }
  
  if (!formData.destination || !isValidAirportCode(formData.destination.toUpperCase())) {
    errors.destination = 'Please enter a valid 3-letter airport code';
  }
  
  if (formData.origin && formData.destination && 
      formData.origin.toUpperCase() === formData.destination.toUpperCase()) {
    errors.destination = 'Origin and destination cannot be the same';
  }
  
  if (!formData.departureDate || !isValidDate(formData.departureDate)) {
    errors.departureDate = 'Please select a valid departure date';
  } else if (!isFutureDate(formData.departureDate)) {
    errors.departureDate = 'Departure date must be in the future';
  }
  
  if (formData.returnDate) {
    if (!isValidDate(formData.returnDate)) {
      errors.returnDate = 'Please select a valid return date';
    } else if (new Date(formData.returnDate) < new Date(formData.departureDate)) {
      errors.returnDate = 'Return date cannot be before departure date';
    }
  }
  
  if (formData.passengers?.adults < 1) {
    errors.passengers = 'At least one adult passenger is required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};