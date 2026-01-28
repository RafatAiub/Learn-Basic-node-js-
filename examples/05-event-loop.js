/**
 * ============================================================================
 * EXAMPLE 5: Understanding the Event Loop
 * ============================================================================
 * 
 * This file demonstrates how Node.js's event loop works - the core mechanism
 * that makes Node.js asynchronous and non-blocking.
 * 
 * Key Concepts:
 * - What is the event loop?
 * - Phases of the event loop
 * - Callbacks, Promises, and timers
 * - process.nextTick() and setImmediate()
 * - Blocking vs. non-blocking operations
 * - Why Node.js is single-threaded but handles concurrency
 */

console.log('=== Understanding the Event Loop ===\n');

// ============================================================================
// PART 1: What is the Event Loop?
// ============================================================================

/**
 * The Event Loop is what allows Node.js to perform non-blocking I/O operations
 * despite JavaScript being single-threaded.
 * 
 * How it works:
 * 1. Node.js runs your JavaScript code
 * 2. When it encounters an async operation (file read, network request, etc.),
 *    it delegates it to the operating system
 * 3. Node.js continues executing other code (doesn't wait!)
 * 4. When the async operation completes, a callback is added to a queue
 * 5. The event loop picks up callbacks from the queue and executes them
 * 
 * This allows Node.js to handle thousands of concurrent connections!
 */

// ============================================================================
// PART 2: Understanding Execution Order
// ============================================================================

console.log('--- Execution Order Demonstration ---\n');

function demonstrateExecutionOrder() {
  console.log('1. Synchronous code (runs immediately)');

  // setTimeout: Executes after a minimum delay (not guaranteed exact)
  setTimeout(() => {
    console.log('4. setTimeout 0ms (runs after current code)');
  }, 0);

  // setImmediate: Executes in the next iteration of the event loop
  setImmediate(() => {
    console.log('5. setImmediate (runs in next event loop iteration)');
  });

  // process.nextTick: Executes BEFORE the next event loop phase
  process.nextTick(() => {
    console.log('3. process.nextTick (runs before next event loop phase)');
  });

  // Promise: Microtask queue (runs after current code, before next event loop)
  Promise.resolve().then(() => {
    console.log('2. Promise.resolve (microtask - runs after sync code)');
  });

  console.log('End of synchronous code\n');
}

// demonstrateExecutionOrder();

// ============================================================================
// PART 3: Event Loop Phases
// ============================================================================

/**
 * The Event Loop has several phases (in order):
 * 
 * 1. Timers: Execute callbacks scheduled by setTimeout() and setInterval()
 * 2. Pending callbacks: Execute I/O callbacks deferred to the next loop iteration
 * 3. Idle, prepare: Internal use only
 * 4. Poll: Fetch new I/O events; execute I/O related callbacks
 * 5. Check: setImmediate() callbacks are invoked here
 * 6. Close callbacks: Some close callbacks, e.g. socket.on('close', ...)
 * 
 * Between each phase, microtasks (Promises, process.nextTick) are executed
 */

function demonstrateEventLoopPhases() {
  console.log('--- Event Loop Phases ---\n');

  // Phase 1: Timers
  setTimeout(() => {
    console.log('Phase 1: Timer callback');
  }, 0);

  // Phase 5: Check (setImmediate)
  setImmediate(() => {
    console.log('Phase 5: setImmediate callback');
  });

  // Microtask (runs between phases)
  Promise.resolve().then(() => {
    console.log('Microtask: Promise callback');
  });

  // process.nextTick (runs before any phase)
  process.nextTick(() => {
    console.log('process.nextTick: Runs before event loop phases');
  });

  console.log('Synchronous code\n');
}

// demonstrateEventLoopPhases();

// ============================================================================
// PART 4: Blocking vs. Non-Blocking Operations
// ============================================================================

console.log('--- Blocking vs. Non-Blocking ---\n');

/**
 * BLOCKING operations stop the event loop:
 * - Synchronous file operations (fs.readFileSync)
 * - CPU-intensive calculations
 * - Infinite loops
 * 
 * NON-BLOCKING operations don't stop the event loop:
 * - Asynchronous file operations (fs.readFile)
 * - Network requests
 * - Timers (setTimeout, setInterval)
 */

function demonstrateBlocking() {
  console.log('Starting blocking operation...');
  
  // This blocks the event loop for 2 seconds
  const start = Date.now();
  while (Date.now() - start < 2000) {
    // Busy wait - blocks everything!
  }
  
  console.log('Blocking operation complete (nothing else could run!)\n');
}

function demonstrateNonBlocking() {
  console.log('Starting non-blocking operation...');
  
  // This doesn't block - other code can run!
  setTimeout(() => {
    console.log('Non-blocking operation complete (other code ran in between!)\n');
  }, 2000);
  
  console.log('This line runs immediately (non-blocking!)\n');
}

// demonstrateBlocking();
// demonstrateNonBlocking();

// ============================================================================
// PART 5: Concurrency Example
// ============================================================================

console.log('--- Concurrency Example ---\n');

/**
 * Even though Node.js is single-threaded, it can handle many operations
 * concurrently because of the event loop!
 */

async function demonstrateConcurrency() {
  console.log('Starting 5 async operations...\n');

  // Start 5 operations "at the same time"
  const operations = [1, 2, 3, 4, 5].map(num => {
    return new Promise(resolve => {
      // Simulate async operation (like reading a file or making API call)
      const delay = Math.random() * 1000; // Random delay 0-1000ms
      setTimeout(() => {
        console.log(`  ✅ Operation ${num} completed (took ${delay.toFixed(0)}ms)`);
        resolve(num);
      }, delay);
    });
  });

  // Wait for all to complete
  await Promise.all(operations);
  console.log('\n✅ All operations completed concurrently!\n');
}

// ============================================================================
// PART 6: Real-World Example: Handling Multiple Requests
// ============================================================================

console.log('--- Real-World Example: Server Handling Requests ---\n');

/**
 * This simulates how a Node.js server handles multiple requests
 * using the event loop.
 */

function simulateServerRequests() {
  const requests = [
    { id: 1, delay: 100 },
    { id: 2, delay: 50 },
    { id: 3, delay: 200 },
    { id: 4, delay: 30 },
    { id: 5, delay: 150 }
  ];

  console.log('Server receives 5 requests simultaneously:\n');

  requests.forEach(request => {
    console.log(`📥 Request ${request.id} received`);

    // Simulate async operation (database query, file read, etc.)
    setTimeout(() => {
      console.log(`📤 Request ${request.id} responded (took ${request.delay}ms)`);
    }, request.delay);
  });

  console.log('\n💡 Notice: All requests are handled concurrently!');
  console.log('   The server doesn\'t wait for one to finish before handling the next.\n');
}

// ============================================================================
// PART 7: process.nextTick() vs setImmediate()
// ============================================================================

console.log('--- process.nextTick() vs setImmediate() ---\n');

/**
 * process.nextTick():
 * - Executes BEFORE the next event loop phase
 * - Can starve the event loop if used excessively
 * - Use for: Ensuring code runs before any async operations
 * 
 * setImmediate():
 * - Executes in the "Check" phase of the event loop
 * - Better for: General async operations
 */

function demonstrateNextTickVsImmediate() {
  console.log('Start');

  setImmediate(() => {
    console.log('setImmediate 1');
  });

  process.nextTick(() => {
    console.log('process.nextTick 1');
    
    process.nextTick(() => {
      console.log('process.nextTick 2 (nested)');
    });
  });

  setImmediate(() => {
    console.log('setImmediate 2');
  });

  process.nextTick(() => {
    console.log('process.nextTick 3');
  });

  console.log('End\n');
  
  // Expected output:
  // Start
  // End
  // process.nextTick 1
  // process.nextTick 3
  // process.nextTick 2 (nested)
  // setImmediate 1
  // setImmediate 2
}

// demonstrateNextTickVsImmediate();

// ============================================================================
// PART 8: Visualizing the Event Loop
// ============================================================================

console.log('--- Visualizing the Event Loop ---\n');

function visualizeEventLoop() {
  console.log('Event Loop Cycle:');
  console.log('');
  console.log('┌─────────────────────────────────────┐');
  console.log('│  1. Execute JavaScript Code         │');
  console.log('│     (synchronous operations)        │');
  console.log('└──────────────┬──────────────────────┘');
  console.log('               │');
  console.log('               ▼');
  console.log('┌─────────────────────────────────────┐');
  console.log('│  2. Execute Microtasks              │');
  console.log('│     - process.nextTick()            │');
  console.log('│     - Promise callbacks             │');
  console.log('└──────────────┬──────────────────────┘');
  console.log('               │');
  console.log('               ▼');
  console.log('┌─────────────────────────────────────┐');
  console.log('│  3. Event Loop Phases:              │');
  console.log('│     a) Timers (setTimeout)          │');
  console.log('│     b) Pending callbacks            │');
  console.log('│     c) Poll (I/O events)            │');
  console.log('│     d) Check (setImmediate)         │');
  console.log('│     e) Close callbacks              │');
  console.log('└──────────────┬──────────────────────┘');
  console.log('               │');
  console.log('               ▼');
  console.log('┌─────────────────────────────────────┐');
  console.log('│  4. Repeat from step 2              │');
  console.log('└─────────────────────────────────────┘');
  console.log('');
}

visualizeEventLoop();

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  demonstrateExecutionOrder();
  
  // Wait a bit for async operations to complete
  await new Promise(resolve => setTimeout(resolve, 100));
  
  console.log('\n');
  demonstrateEventLoopPhases();
  
  await new Promise(resolve => setTimeout(resolve, 100));
  
  console.log('\n');
  await demonstrateConcurrency();
  
  console.log('\n');
  simulateServerRequests();
  
  await new Promise(resolve => setTimeout(resolve, 300));
  
  console.log('\n');
  demonstrateNextTickVsImmediate();
  
  await new Promise(resolve => setTimeout(resolve, 10));

  console.log('=== Summary ===');
  console.log('✅ Understood what the event loop is');
  console.log('✅ Learned event loop phases');
  console.log('✅ Saw blocking vs. non-blocking operations');
  console.log('✅ Understood how Node.js handles concurrency');
  console.log('✅ Learned about process.nextTick() vs setImmediate()');
  console.log('\n🎉 You now understand how Node.js works under the hood!');
  console.log('\nNext: Explore data/server.js to see Express framework in action!');
}

main().catch(console.error);

