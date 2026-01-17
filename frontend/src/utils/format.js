// Format currency with currency symbol
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Format date to readable string
export const formatDate = (dateString, options = {}) => {
  const date = new Date(dateString);
  const defaultOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  };
  return date.toLocaleDateString('en-US', { ...defaultOptions, ...options });
};

// Format time to HH:MM
export const formatTime = (dateTime) => {
  const date = new Date(dateTime);
  return date.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  });
};

// Format duration from ISO 8601 to readable format
export const formatDuration = (duration) => {
  // Remove PT from ISO duration
  const time = duration.replace('PT', '');
  
  // Extract hours and minutes
  const hoursMatch = time.match(/(\d+)H/);
  const minutesMatch = time.match(/(\d+)M/);
  
  const hours = hoursMatch ? parseInt(hoursMatch[1]) : 0;
  const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 0;
  
  if (hours > 0 && minutes > 0) {
    return `${hours}h ${minutes}m`;
  } else if (hours > 0) {
    return `${hours}h`;
  } else if (minutes > 0) {
    return `${minutes}m`;
  }
  
  return '0h';
};

// Calculate total duration from multiple segments
export const calculateTotalDuration = (segments) => {
  let totalMinutes = 0;
  
  segments.forEach(segment => {
    const match = segment.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    const hours = parseInt(match[1] || 0);
    const minutes = parseInt(match[2] || 0);
    totalMinutes += hours * 60 + minutes;
  });
  
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  if (hours > 0 && minutes > 0) {
    return `${hours}h ${minutes}m`;
  } else if (hours > 0) {
    return `${hours}h`;
  } else if (minutes > 0) {
    return `${minutes}m`;
  }
  
  return '0h';
};

// Get layover count
export const getLayoverCount = (segments) => {
  return Math.max(0, segments.length - 1);
};

// Format layover text
export const formatLayoverText = (segments) => {
  const layovers = getLayoverCount(segments);
  if (layovers === 0) return 'Direct';
  if (layovers === 1) return '1 stop';
  return `${layovers} stops`;
};