/**
 * Date formatting utilities for better user experience
 */

/**
 * Format a date string to a more readable format
 * @param {string|Date} dateString - The date to format
 * @param {Object} options - Formatting options
 * @returns {string} - Formatted date string
 */
export function formatDate(dateString, options = {}) {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    const defaultOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...options
    };
    
    return date.toLocaleDateString('en-US', defaultOptions);
  } catch (error) {
    console.warn('Error formatting date:', error);
    return 'Invalid Date';
  }
}

/**
 * Format a date with time in a readable format
 * @param {string|Date} dateString - The date to format
 * @param {Object} options - Formatting options
 * @returns {string} - Formatted date and time string
 */
export function formatDateTime(dateString, options = {}) {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      ...options
    };
    
    return date.toLocaleDateString('en-US', defaultOptions);
  } catch (error) {
    console.warn('Error formatting date time:', error);
    return 'Invalid Date';
  }
}

/**
 * Format a date to show relative time (e.g., "2 days ago", "Just now")
 * @param {string|Date} dateString - The date to format
 * @returns {string} - Relative time string
 */
export function formatRelativeTime(dateString) {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    const now = new Date();
    
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    const diffInSeconds = Math.floor((now - date) / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInWeeks = Math.floor(diffInDays / 7);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);
    
    // Future dates
    if (diffInSeconds < 0) {
      const futureDays = Math.abs(diffInDays);
      if (futureDays === 0) return 'Today';
      if (futureDays === 1) return 'Tomorrow';
      if (futureDays < 7) return `In ${futureDays} days`;
      return formatDate(dateString);
    }
    
    // Past dates
    if (diffInSeconds < 60) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    if (diffInWeeks < 4) return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;
    if (diffInMonths < 12) return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`;
    return `${diffInYears} year${diffInYears > 1 ? 's' : ''} ago`;
    
  } catch (error) {
    console.warn('Error formatting relative time:', error);
    return 'Invalid Date';
  }
}

/**
 * Format a date for display in a compact format
 * @param {string|Date} dateString - The date to format
 * @returns {string} - Compact formatted date
 */
export function formatCompactDate(dateString) {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const isThisYear = date.getFullYear() === now.getFullYear();
    
    if (isToday) {
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    }
    
    if (isThisYear) {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
    
  } catch (error) {
    console.warn('Error formatting compact date:', error);
    return 'Invalid Date';
  }
}

/**
 * Format a date for lesson scheduling display
 * @param {string|Date} dateString - The date to format
 * @returns {string} - Lesson formatted date
 */
export function formatLessonDate(dateString) {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    const options = {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    };
    
    return date.toLocaleDateString('en-US', options);
    
  } catch (error) {
    console.warn('Error formatting lesson date:', error);
    return 'Invalid Date';
  }
}

/**
 * Check if a date is today
 * @param {string|Date} dateString - The date to check
 * @returns {boolean} - True if the date is today
 */
export function isToday(dateString) {
  if (!dateString) return false;
  
  try {
    const date = new Date(dateString);
    const today = new Date();
    
    return date.toDateString() === today.toDateString();
  } catch (error) {
    return false;
  }
}

/**
 * Check if a date is in the future
 * @param {string|Date} dateString - The date to check
 * @returns {boolean} - True if the date is in the future
 */
export function isFuture(dateString) {
  if (!dateString) return false;
  
  try {
    const date = new Date(dateString);
    const now = new Date();
    
    return date > now;
  } catch (error) {
    return false;
  }
}

/**
 * Get a user-friendly date format for different contexts
 * @param {string|Date} dateString - The date to format
 * @param {string} context - The context: 'short', 'long', 'relative', 'lesson', 'compact'
 * @returns {string} - Formatted date string
 */
export function getFormattedDate(dateString, context = 'short') {
  switch (context) {
    case 'long':
      return formatDateTime(dateString);
    case 'relative':
      return formatRelativeTime(dateString);
    case 'lesson':
      return formatLessonDate(dateString);
    case 'compact':
      return formatCompactDate(dateString);
    case 'short':
    default:
      return formatDate(dateString);
  }
}