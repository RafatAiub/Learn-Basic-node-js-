/**
 * ============================================================================
 * UTILITY MODULE: Helper Functions
 * ============================================================================
 * 
 * This module demonstrates:
 * - Creating reusable utility functions
 * - Exporting multiple functions
 * - Common patterns in Node.js applications
 * - Error handling utilities
 * - Data formatting helpers
 */

// ============================================================================
// PART 1: Date and Time Utilities
// ============================================================================

/**
 * Formats a date to a readable string
 * @param {Date} date - The date to format
 * @returns {string} Formatted date string
 */
function formatDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Formats a date to ISO string with custom format
 * @param {Date} date - The date to format
 * @returns {string} ISO formatted string
 */
function formatISO(date = new Date()) {
  return date.toISOString();
}

/**
 * Gets a human-readable time ago string
 * @param {Date} date - The date to compare
 * @returns {string} Time ago string (e.g., "2 hours ago")
 */
function timeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)} days ago`;
  
  return formatDate(date);
}

// ============================================================================
// PART 2: String Utilities
// ============================================================================

/**
 * Capitalizes the first letter of a string
 * @param {string} str - The string to capitalize
 * @returns {string} Capitalized string
 */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Truncates a string to a maximum length
 * @param {string} str - The string to truncate
 * @param {number} maxLength - Maximum length
 * @param {string} suffix - Suffix to add if truncated (default: '...')
 * @returns {string} Truncated string
 */
function truncate(str, maxLength = 50, suffix = '...') {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - suffix.length) + suffix;
}

/**
 * Generates a random ID (simple implementation)
 * @returns {number} Random ID based on timestamp
 */
function generateId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

// ============================================================================
// PART 3: Validation Utilities
// ============================================================================

/**
 * Validates if a string is a valid email (simple validation)
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid email
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validates if a value is not empty
 * @param {*} value - Value to validate
 * @returns {boolean} True if not empty
 */
function isNotEmpty(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return true;
}

// ============================================================================
// PART 4: Error Handling Utilities
// ============================================================================

/**
 * Creates a standardized error response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @param {*} details - Additional error details
 * @returns {Object} Error response object
 */
function createErrorResponse(message, statusCode = 500, details = null) {
  const error = {
    error: true,
    message,
    statusCode,
    timestamp: new Date().toISOString()
  };
  
  if (details) {
    error.details = details;
  }
  
  return error;
}

/**
 * Safely parses JSON with error handling
 * @param {string} jsonString - JSON string to parse
 * @param {*} defaultValue - Default value if parsing fails
 * @returns {*} Parsed object or default value
 */
function safeJsonParse(jsonString, defaultValue = null) {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.warn('JSON parse error:', error.message);
    return defaultValue;
  }
}

// ============================================================================
// PART 5: Array Utilities
// ============================================================================

/**
 * Removes duplicate items from an array
 * @param {Array} array - Array to deduplicate
 * @returns {Array} Array without duplicates
 */
function removeDuplicates(array) {
  return [...new Set(array)];
}

/**
 * Groups array items by a key
 * @param {Array} array - Array to group
 * @param {string|Function} key - Key to group by
 * @returns {Object} Grouped object
 */
function groupBy(array, key) {
  return array.reduce((groups, item) => {
    const groupKey = typeof key === 'function' ? key(item) : item[key];
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(item);
    return groups;
  }, {});
}

// ============================================================================
// PART 6: Logging Utilities
// ============================================================================

/**
 * Logs a message with a timestamp
 * @param {string} message - Message to log
 * @param {string} level - Log level (info, warn, error)
 */
function log(message, level = 'info') {
  const timestamp = new Date().toISOString();
  const prefix = {
    info: 'ℹ️',
    warn: '⚠️',
    error: '❌',
    success: '✅'
  }[level] || 'ℹ️';
  
  console.log(`[${timestamp}] ${prefix} ${message}`);
}

// ============================================================================
// EXPORTS
// ============================================================================

/**
 * We can export functions in different ways:
 * 
 * Method 1: Export an object with all functions
 * Method 2: Export individual functions
 * Method 3: Export a default object
 * 
 * Here we use Method 1 - it's clear and organized
 */

module.exports = {
  // Date utilities
  formatDate,
  formatISO,
  timeAgo,
  
  // String utilities
  capitalize,
  truncate,
  generateId,
  
  // Validation utilities
  isValidEmail,
  isNotEmpty,
  
  // Error handling utilities
  createErrorResponse,
  safeJsonParse,
  
  // Array utilities
  removeDuplicates,
  groupBy,
  
  // Logging utilities
  log
};

/**
 * USAGE EXAMPLE:
 * 
 * const helpers = require('./utils/helpers');
 * 
 * // Use the functions
 * const formatted = helpers.formatDate(new Date());
 * const id = helpers.generateId();
 * const isValid = helpers.isValidEmail('user@example.com');
 * 
 * // Or use destructuring
 * const { formatDate, generateId, log } = require('./utils/helpers');
 * log('Application started', 'info');
 */

