/**
 * ============================================================================
 * EXAMPLE 6: Using Your Own Modules
 * ============================================================================
 * 
 * This file demonstrates how to use the utility module we created.
 * It shows practical examples of importing and using custom modules.
 */

// Import the helpers module
// The path is relative to this file's location
const helpers = require('../utils/helpers');

// Or use destructuring to import specific functions
const { formatDate, generateId, log, capitalize, truncate } = require('../utils/helpers');

console.log('=== Using Custom Modules ===\n');

// ============================================================================
// Using Date Utilities
// ============================================================================

console.log('--- Date Utilities ---');
const now = new Date();
console.log('Formatted date:', helpers.formatDate(now));
console.log('ISO format:', helpers.formatISO(now));
console.log('Time ago:', helpers.timeAgo(new Date(Date.now() - 3600000))); // 1 hour ago
console.log('');

// ============================================================================
// Using String Utilities
// ============================================================================

console.log('--- String Utilities ---');
console.log('Capitalized:', capitalize('hello world'));
console.log('Truncated:', truncate('This is a very long string that needs to be truncated', 30));
console.log('Generated ID:', generateId());
console.log('');

// ============================================================================
// Using Validation Utilities
// ============================================================================

console.log('--- Validation Utilities ---');
console.log('Valid email?', helpers.isValidEmail('user@example.com'));
console.log('Valid email?', helpers.isValidEmail('invalid-email'));
console.log('Not empty?', helpers.isNotEmpty('hello'));
console.log('Not empty?', helpers.isNotEmpty(''));
console.log('');

// ============================================================================
// Using Logging Utilities
// ============================================================================

console.log('--- Logging Utilities ---');
helpers.log('Application started', 'info');
helpers.log('Warning message', 'warn');
helpers.log('Error occurred', 'error');
helpers.log('Operation successful', 'success');
console.log('');

// ============================================================================
// Using Error Handling Utilities
// ============================================================================

console.log('--- Error Handling Utilities ---');
const errorResponse = helpers.createErrorResponse('Something went wrong', 500, { code: 'ERR_001' });
console.log('Error response:', JSON.stringify(errorResponse, null, 2));

const validJson = helpers.safeJsonParse('{"name": "Node.js"}', {});
const invalidJson = helpers.safeJsonParse('invalid json', {});
console.log('Valid JSON parsed:', validJson);
console.log('Invalid JSON handled:', invalidJson);
console.log('');

// ============================================================================
// Using Array Utilities
// ============================================================================

console.log('--- Array Utilities ---');
const numbers = [1, 2, 2, 3, 3, 3, 4];
console.log('Original:', numbers);
console.log('No duplicates:', helpers.removeDuplicates(numbers));

const todos = [
  { id: 1, status: 'done', text: 'Learn Node.js' },
  { id: 2, status: 'pending', text: 'Build API' },
  { id: 3, status: 'done', text: 'Deploy app' }
];
const grouped = helpers.groupBy(todos, 'status');
console.log('Grouped by status:', JSON.stringify(grouped, null, 2));
console.log('');

// ============================================================================
// Real-World Example: Processing Data
// ============================================================================

console.log('--- Real-World Example ---');

// Simulate processing todos
const sampleTodos = [
  { id: 1, text: 'learn node.js basics', done: false, createdAt: new Date(Date.now() - 86400000) },
  { id: 2, text: 'build a rest api', done: true, createdAt: new Date(Date.now() - 3600000) },
  { id: 3, text: 'deploy to production', done: false, createdAt: new Date() }
];

console.log('Processing todos:');
sampleTodos.forEach(todo => {
  const formattedText = capitalize(todo.text);
  const timeInfo = helpers.timeAgo(todo.createdAt);
  const status = todo.done ? '✅' : '⏳';
  console.log(`  ${status} ${formattedText} (${timeInfo})`);
});

console.log('\n=== Summary ===');
console.log('✅ Learned how to import and use custom modules');
console.log('✅ Used destructuring to import specific functions');
console.log('✅ Saw practical examples of utility functions');
console.log('✅ Understood module organization patterns');
console.log('\n🎉 You can now create and use your own Node.js modules!');

