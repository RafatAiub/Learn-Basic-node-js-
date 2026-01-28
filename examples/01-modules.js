/**
 * ============================================================================
 * EXAMPLE 1: Understanding Node.js Modules
 * ============================================================================
 * 
 * This file demonstrates how Node.js modules work - the foundation of
 * organizing code in Node.js applications.
 * 
 * Key Concepts:
 * - require() - Importing modules
 * - module.exports - Exporting from modules
 * - Built-in modules vs. your own modules
 * - Module caching (modules are loaded once)
 */

// ============================================================================
// PART 1: Using Built-in Node.js Modules
// ============================================================================

// Node.js comes with many built-in modules. You don't need to install them.
// Here are some common ones:

const fs = require('fs');              // File system operations
const path = require('path');          // Path manipulation utilities
const http = require('http');          // HTTP server/client
const os = require('os');              // Operating system utilities
const util = require('util');          // Utility functions

// Let's use some of these:
console.log('=== Using Built-in Modules ===');

// Get the current working directory
const currentDir = process.cwd();      // process is a global object in Node.js
console.log('Current directory:', currentDir);

// Get the platform (Windows, Linux, macOS, etc.)
console.log('Platform:', os.platform());

// Get the home directory
console.log('Home directory:', os.homedir());

// Join path segments (works cross-platform)
const filePath = path.join(__dirname, '..', 'data', 'todos.json');
console.log('Joined path:', filePath);

// ============================================================================
// PART 2: Creating Your Own Module
// ============================================================================

// Let's create a simple utility module. First, let's see what we can export:

// Example 1: Export a single function
function greet(name) {
  return `Hello, ${name}! Welcome to Node.js!`;
}

// Example 2: Export an object with multiple functions
const mathUtils = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
  divide: (a, b) => {
    if (b === 0) throw new Error('Cannot divide by zero!');
    return a / b;
  }
};

// Example 3: Export a class
class Calculator {
  constructor() {
    this.history = [];
  }

  calculate(operation, a, b) {
    let result;
    switch(operation) {
      case 'add': result = a + b; break;
      case 'subtract': result = a - b; break;
      case 'multiply': result = a * b; break;
      case 'divide': result = a / b; break;
      default: throw new Error('Unknown operation');
    }
    this.history.push({ operation, a, b, result });
    return result;
  }

  getHistory() {
    return this.history;
  }
}

// ============================================================================
// PART 3: Different Ways to Export
// ============================================================================

// Method 1: Export a single function/object
// module.exports = greet;

// Method 2: Export multiple things as an object
// module.exports = { greet, mathUtils, Calculator };

// Method 3: Add properties to exports object (alternative syntax)
// exports.greet = greet;
// exports.mathUtils = mathUtils;
// exports.Calculator = Calculator;

// For this example, let's export everything:
module.exports = {
  greet,
  mathUtils,
  Calculator
};

// ============================================================================
// PART 4: Using Our Module (in this same file for demonstration)
// ============================================================================

// In a real application, you'd import this module in another file like:
// const myModule = require('./01-modules');
// But for demonstration, let's use it here:

console.log('\n=== Using Our Custom Module ===');
console.log(greet('Developer'));

console.log('\nMath operations:');
console.log('5 + 3 =', mathUtils.add(5, 3));
console.log('10 - 4 =', mathUtils.subtract(10, 4));
console.log('6 * 7 =', mathUtils.multiply(6, 7));
console.log('20 / 4 =', mathUtils.divide(20, 4));

const calc = new Calculator();
calc.calculate('add', 10, 5);
calc.calculate('multiply', 3, 4);
console.log('\nCalculator history:', calc.getHistory());

// ============================================================================
// PART 5: Understanding Module Caching
// ============================================================================

/**
 * IMPORTANT: Node.js caches modules!
 * 
 * When you require() a module, Node.js:
 * 1. Checks if it's already been loaded
 * 2. If yes, returns the cached version
 * 3. If no, loads it once and caches it
 * 
 * This means:
 * - Modules are loaded only once (efficient!)
 * - Changes to module.exports after first load won't affect other files
 * - You can share state across files that require the same module
 */

console.log('\n=== Module Caching Demo ===');
console.log('__dirname:', __dirname);        // Directory of current module
console.log('__filename:', __filename);      // Full path of current module
console.log('module.id:', module.id);        // Module identifier
console.log('module.loaded:', module.loaded); // Whether module has finished loading

// ============================================================================
// PART 6: Using Third-Party Modules (NPM packages)
// ============================================================================

/**
 * To use packages from NPM (Node Package Manager):
 * 
 * 1. Install: npm install <package-name>
 * 2. Require: const package = require('package-name')
 * 
 * Example (if you had installed express):
 * const express = require('express');
 * 
 * NPM packages are stored in node_modules/ directory
 * Your dependencies are listed in package.json
 */

console.log('\n=== Summary ===');
console.log('✅ Learned about require() and module.exports');
console.log('✅ Understood built-in vs. custom modules');
console.log('✅ Saw different export patterns');
console.log('✅ Discovered module caching behavior');
console.log('\nNext: Run examples/02-filesystem.js to learn file operations!');

