/**
 * ============================================================================
 * EXAMPLE 4: Asynchronous Programming in Node.js
 * ============================================================================
 * 
 * This file demonstrates the three main ways to handle asynchronous operations
 * in Node.js: Callbacks, Promises, and async/await.
 * 
 * Key Concepts:
 * - Why Node.js is asynchronous
 * - Callbacks (the original way)
 * - Promises (the modern way)
 * - async/await (the cleanest way)
 * - Error handling in async code
 * - Parallel vs. sequential operations
 */

const fs = require('fs');
const fsPromises = require('fs').promises;
const path = require('path');

console.log('=== Asynchronous Programming in Node.js ===\n');

// ============================================================================
// PART 1: Why Asynchronous?
// ============================================================================

/**
 * Node.js is SINGLE-THREADED but handles I/O operations ASYNCHRONOUSLY.
 * 
 * Why? Because I/O operations (reading files, network requests, database queries)
 * are SLOW compared to CPU operations. If we waited for them synchronously,
 * our server would be blocked and couldn't handle other requests.
 * 
 * Example:
 * - Reading a file: ~10ms (feels instant to us, but 10 million CPU cycles!)
 * - Network request: ~100-500ms
 * - Database query: ~50-200ms
 * 
 * While waiting for I/O, Node.js can handle other requests!
 */

// ============================================================================
// PART 2: Callbacks (The Original Way)
// ============================================================================

console.log('--- Callbacks (The Original Way) ---\n');

/**
 * Callbacks are functions passed as arguments that get called when
 * an operation completes.
 * 
 * Pattern: function(error, result)
 * - First parameter: error (if something went wrong)
 * - Second parameter: result (if successful)
 */

function demonstrateCallbacks() {
  const filePath = path.join(__dirname, '..', 'data', 'todos.json');

  // Read file using callback
  fs.readFile(filePath, 'utf8', (error, data) => {
    if (error) {
      console.log('❌ Error:', error.message);
      return;
    }
    console.log('✅ Callback: File read successfully');
    console.log('   Content length:', data.length, 'characters\n');

    // Nested callback (callback hell!)
    fs.writeFile(filePath + '.backup', data, 'utf8', (error) => {
      if (error) {
        console.log('❌ Backup error:', error.message);
        return;
      }
      console.log('✅ Callback: Backup created\n');

      // Clean up
      fs.unlink(filePath + '.backup', (error) => {
        if (error) {
          console.log('❌ Cleanup error:', error.message);
        } else {
          console.log('✅ Callback: Backup deleted\n');
        }
      });
    });
  });

  // This runs IMMEDIATELY, before the file is read!
  // This demonstrates non-blocking behavior
  console.log('This line runs BEFORE the file is read (non-blocking!)');
}

// demonstrateCallbacks();

// ============================================================================
// PART 3: Promises (The Modern Way)
// ============================================================================

console.log('--- Promises (The Modern Way) ---\n');

/**
 * Promises represent a value that will be available in the future.
 * 
 * States:
 * - Pending: Operation in progress
 * - Fulfilled: Operation succeeded
 * - Rejected: Operation failed
 * 
 * Methods:
 * - .then() - Handle success
 * - .catch() - Handle errors
 * - .finally() - Always runs
 */

async function demonstratePromises() {
  const filePath = path.join(__dirname, '..', 'data', 'todos.json');

  // Using Promises (fsPromises)
  fsPromises.readFile(filePath, 'utf8')
    .then(data => {
      console.log('✅ Promise: File read successfully');
      console.log('   Content length:', data.length, 'characters');
      return fsPromises.writeFile(filePath + '.backup', data, 'utf8');
    })
    .then(() => {
      console.log('✅ Promise: Backup created');
      return fsPromises.unlink(filePath + '.backup');
    })
    .then(() => {
      console.log('✅ Promise: Backup deleted\n');
    })
    .catch(error => {
      console.log('❌ Promise error:', error.message);
    });
}

// demonstratePromises();

// ============================================================================
// PART 4: async/await (The Cleanest Way)
// ============================================================================

console.log('--- async/await (The Cleanest Way) ---\n');

/**
 * async/await is syntactic sugar over Promises.
 * It makes asynchronous code look like synchronous code!
 * 
 * Rules:
 * - Use 'async' keyword before function
 * - Use 'await' before Promise-returning operations
 * - Use try/catch for error handling
 */

async function demonstrateAsyncAwait() {
  const filePath = path.join(__dirname, '..', 'data', 'todos.json');

  try {
    // Read file - waits for completion before moving to next line
    const data = await fsPromises.readFile(filePath, 'utf8');
    console.log('✅ async/await: File read successfully');
    console.log('   Content length:', data.length, 'characters');

    // Write backup - waits for completion
    await fsPromises.writeFile(filePath + '.backup', data, 'utf8');
    console.log('✅ async/await: Backup created');

    // Delete backup - waits for completion
    await fsPromises.unlink(filePath + '.backup');
    console.log('✅ async/await: Backup deleted\n');
  } catch (error) {
    console.log('❌ async/await error:', error.message);
  }
}

// demonstrateAsyncAwait();

// ============================================================================
// PART 5: Sequential vs. Parallel Operations
// ============================================================================

console.log('--- Sequential vs. Parallel Operations ---\n');

/**
 * Sequential: Operations run one after another
 * Parallel: Operations run at the same time (faster!)
 */

async function demonstrateSequential() {
  console.log('Sequential execution (slower):');
  const start = Date.now();

  const file1 = await fsPromises.readFile(path.join(__dirname, '..', 'package.json'), 'utf8');
  console.log('  ✅ File 1 read');

  const file2 = await fsPromises.readFile(path.join(__dirname, '..', 'data', 'todos.json'), 'utf8');
  console.log('  ✅ File 2 read');

  const elapsed = Date.now() - start;
  console.log(`  Total time: ${elapsed}ms\n`);
}

async function demonstrateParallel() {
  console.log('Parallel execution (faster):');
  const start = Date.now();

  // Start both operations at the same time
  const [file1, file2] = await Promise.all([
    fsPromises.readFile(path.join(__dirname, '..', 'package.json'), 'utf8'),
    fsPromises.readFile(path.join(__dirname, '..', 'data', 'todos.json'), 'utf8')
  ]);

  console.log('  ✅ Both files read simultaneously');
  const elapsed = Date.now() - start;
  console.log(`  Total time: ${elapsed}ms\n`);
}

// ============================================================================
// PART 6: Creating Your Own Promises
// ============================================================================

console.log('--- Creating Your Own Promises ---\n');

/**
 * Sometimes you need to wrap callback-based code in Promises,
 * or create Promises from scratch.
 */

// Example 1: Wrap a callback in a Promise
function readFilePromise(filePath) {
  return new Promise((resolve, reject) => {
    fs.readFile(filePath, 'utf8', (error, data) => {
      if (error) {
        reject(error);  // Promise rejected (failed)
      } else {
        resolve(data);  // Promise resolved (succeeded)
      }
    });
  });
}

// Example 2: Create a Promise from scratch
function delay(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

async function demonstrateCustomPromises() {
  console.log('Waiting 1 second...');
  await delay(1000);
  console.log('✅ 1 second passed!\n');

  try {
    const data = await readFilePromise(path.join(__dirname, '..', 'package.json'));
    console.log('✅ Custom Promise: File read successfully');
    console.log('   File size:', data.length, 'characters\n');
  } catch (error) {
    console.log('❌ Custom Promise error:', error.message);
  }
}

// ============================================================================
// PART 7: Error Handling Patterns
// ============================================================================

console.log('--- Error Handling Patterns ---\n');

async function demonstrateErrorHandling() {
  const nonExistentFile = path.join(__dirname, 'does-not-exist.txt');

  // Pattern 1: try/catch (recommended)
  try {
    await fsPromises.readFile(nonExistentFile, 'utf8');
  } catch (error) {
    console.log('✅ Error caught with try/catch:', error.code);
  }

  // Pattern 2: .catch() on Promise
  await fsPromises.readFile(nonExistentFile, 'utf8')
    .catch(error => {
      console.log('✅ Error caught with .catch():', error.code);
    });

  // Pattern 3: Handle errors in Promise.all
  const results = await Promise.allSettled([
    fsPromises.readFile(nonExistentFile, 'utf8'),
    fsPromises.readFile(path.join(__dirname, '..', 'package.json'), 'utf8')
  ]);

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      console.log(`✅ Promise ${index + 1}: Success`);
    } else {
      console.log(`❌ Promise ${index + 1}: Failed -`, result.reason.code);
    }
  });
  console.log('');
}

// ============================================================================
// PART 8: Real-World Example: Processing Multiple Files
// ============================================================================

async function processFiles() {
  console.log('--- Real-World Example: Processing Files ---\n');

  const files = [
    path.join(__dirname, '..', 'package.json'),
    path.join(__dirname, '..', 'data', 'todos.json')
  ];

  try {
    // Read all files in parallel
    const contents = await Promise.all(
      files.map(file => fsPromises.readFile(file, 'utf8'))
    );

    // Process each file
    contents.forEach((content, index) => {
      const fileName = path.basename(files[index]);
      console.log(`✅ Processed ${fileName}: ${content.length} characters`);
    });

    console.log('\n✅ All files processed successfully!\n');
  } catch (error) {
    console.log('❌ Error processing files:', error.message);
  }
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  await demonstrateAsyncAwait();
  await demonstrateSequential();
  await demonstrateParallel();
  await demonstrateCustomPromises();
  await demonstrateErrorHandling();
  await processFiles();

  console.log('=== Summary ===');
  console.log('✅ Learned callbacks, Promises, and async/await');
  console.log('✅ Understood sequential vs. parallel execution');
  console.log('✅ Practiced error handling patterns');
  console.log('✅ Created custom Promises');
  console.log('\nNext: Run examples/05-event-loop.js to understand the event loop!');
}

main().catch(console.error);

