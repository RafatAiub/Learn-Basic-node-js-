/**
 * ============================================================================
 * server.js – Express-based REST API Server
 * ============================================================================
 * 
 * This file demonstrates building a real-world Node.js application using
 * the Express framework. It combines all the concepts you've learned:
 * - Modules and require()
 * - File system operations
 * - HTTP server (via Express)
 * - Asynchronous programming (async/await)
 * - Error handling
 * - REST API design
 * 
 * Key Express Concepts:
 * - Middleware: Functions that run between request and response
 * - Routing: Matching URLs to handler functions
 * - Request/Response objects: Enhanced versions of Node's http objects
 * - Error handling: Centralized error management
 */

// ============================================================================
// PART 1: Importing Modules
// ============================================================================

// Built-in Node.js modules (no installation needed)
const path = require('path');        // Cross-platform path manipulation
const fs = require('fs').promises;   // Promise-based file system API

// Third-party module (installed via npm)
// Express is a minimal web framework that makes building APIs easier
const express = require('express');

// ============================================================================
// PART 2: Creating the Express Application
// ============================================================================

/**
 * express() creates an Express application instance.
 * This app object has methods for:
 * - Defining routes (app.get, app.post, etc.)
 * - Adding middleware (app.use)
 * - Starting the server (app.listen)
 */
const app = express();

// ============================================================================
// PART 3: Middleware
// ============================================================================

/**
 * MIDDLEWARE are functions that execute during the request-response cycle.
 * They can:
 * - Modify request/response objects
 * - Execute code
 * - End the request-response cycle
 * - Call the next middleware in the stack
 * 
 * Middleware order matters! They execute in the order they're defined.
 */

// Middleware 1: Parse JSON request bodies
// When a request has Content-Type: application/json, this automatically
// parses the JSON and makes it available as req.body
app.use(express.json());

// Middleware 2: Serve static files
// This serves files from the "public" directory as if they were at the root URL
// Example: public/index.html is served at http://localhost:3000/index.html
// __dirname is the directory of the current file (data/)
// We go up one level (..) then into public/
app.use(express.static(path.join(__dirname, '..', 'public')));

/**
 * How middleware works:
 * 
 * Request comes in → Middleware 1 → Middleware 2 → Route Handler → Response
 * 
 * Each middleware can:
 * - Do something with the request
 * - Call next() to pass to the next middleware
 * - Send a response (ending the cycle)
 */

// ============================================================================
// PART 4: Database Helper Functions
// ============================================================================

/**
 * In a real application, you'd use a proper database (MongoDB, PostgreSQL, etc.).
 * For learning purposes, we're using a JSON file as a simple "database".
 * 
 * This demonstrates:
 * - File I/O operations
 * - Error handling
 * - Async/await patterns
 */

// Path to our JSON "database" file
// __dirname = directory of this file (data/)
// So DB_PATH = data/todos.json
const DB_PATH = path.join(__dirname, 'todos.json');

/**
 * Load todos from the JSON file
 * @returns {Promise<Array>} Array of todo items
 * 
 * This function:
 * 1. Reads the file asynchronously (doesn't block other requests)
 * 2. Parses the JSON
 * 3. Returns an empty array if file doesn't exist (graceful degradation)
 */
async function loadTodos() {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    // If file doesn't exist or JSON is invalid, start with empty array
    // This is graceful error handling - we don't crash, we just start fresh
    console.warn('Could not read todos.json – starting with empty list');
    return [];
  }
}

/**
 * Save todos to the JSON file
 * @param {Array} todos - Array of todo items to save
 * 
 * This function:
 * 1. Converts the array to JSON string
 * 2. Writes it to the file (overwrites existing content)
 * 3. Uses pretty printing (null, 2) for readability
 */
async function saveTodos(todos) {
  // JSON.stringify(todos, null, 2) means:
  // - todos: data to stringify
  // - null: no replacer function
  // - 2: indent with 2 spaces (pretty print)
  await fs.writeFile(DB_PATH, JSON.stringify(todos, null, 2), 'utf8');
}

// ============================================================================
// PART 5: API Routes (REST Endpoints)
// ============================================================================

/**
 * ROUTING: Matching HTTP methods and URL patterns to handler functions
 * 
 * Express routing methods:
 * - app.get() - Handle GET requests (read data)
 * - app.post() - Handle POST requests (create data)
 * - app.put() - Handle PUT requests (update data)
 * - app.delete() - Handle DELETE requests (delete data)
 * 
 * Route handler function signature:
 * (req, res, next) => { ... }
 * - req: Request object (contains data about the incoming request)
 * - res: Response object (used to send response back)
 * - next: Function to pass control to next middleware
 */

// ============================================================================
// Route 1: GET /api/todos - Retrieve all todos
// ============================================================================

/**
 * GET requests are used to retrieve data (should not modify data)
 * 
 * Example: GET http://localhost:3000/api/todos
 * 
 * This route:
 * 1. Loads todos from the JSON file (async operation)
 * 2. Sends them back as JSON
 * 3. Handles errors gracefully
 */
app.get('/api/todos', async (req, res, next) => {
  try {
    // Load todos from file (this is async, so we use await)
    const todos = await loadTodos();
    
    // res.json() automatically:
    // - Sets Content-Type: application/json
    // - Converts object to JSON string
    // - Sends response with status 200 (OK)
    res.json(todos);
  } catch (err) {
    // If something goes wrong, pass error to error handler middleware
    // next(err) triggers the error-handling middleware at the bottom
    next(err);
  }
});

// ============================================================================
// Route 2: POST /api/todos - Create a new todo
// ============================================================================

/**
 * POST requests are used to create new resources
 * 
 * Example: POST http://localhost:3000/api/todos
 * Body: { "text": "Learn Node.js" }
 * 
 * This route:
 * 1. Extracts data from request body (req.body - populated by express.json() middleware)
 * 2. Validates the data
 * 3. Creates a new todo with unique ID
 * 4. Saves to file
 * 5. Returns the created todo
 */
app.post('/api/todos', async (req, res, next) => {
  try {
    // Destructure text from request body
    // req.body is available because of express.json() middleware
    const { text } = req.body;
    
    // Validation: Check if required field is present
    if (!text) {
      // Return early with 400 Bad Request status
      // We use return to stop execution here
      return res.status(400).json({ error: 'Missing "text" field' });
    }

    // Load existing todos
    const todos = await loadTodos();
    
    // Create new todo object
    // Date.now() gives us a unique ID (timestamp in milliseconds)
    const newTodo = {
      id: Date.now(),
      text: text.trim(),  // Remove leading/trailing whitespace
      done: false         // New todos start as not done
    };
    
    // Add to array
    todos.push(newTodo);
    
    // Save to file
    await saveTodos(todos);
    
    // Return the created todo with 201 Created status
    // 201 is the proper status code for successful resource creation
    res.status(201).json(newTodo);
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// Route 3: PUT /api/todos/:id - Update a todo (toggle done status)
// ============================================================================

/**
 * PUT requests are used to update existing resources
 * 
 * Example: PUT http://localhost:3000/api/todos/1234567890
 * 
 * URL Parameters:
 * - :id is a route parameter (captured from URL)
 * - Access via req.params.id
 * 
 * This route:
 * 1. Extracts ID from URL
 * 2. Finds the todo
 * 3. Toggles the done status
 * 4. Saves changes
 * 5. Returns updated todo
 */
app.put('/api/todos/:id', async (req, res, next) => {
  try {
    // Convert string ID to number
    // req.params contains route parameters (from :id in the URL)
    const id = Number(req.params.id);
    
    // Load todos
    const todos = await loadTodos();
    
    // Find the todo with matching ID
    // Array.find() returns the first matching item or undefined
    const todo = todos.find(t => t.id === id);
    
    // If not found, return 404 Not Found
    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    // Toggle the done status
    todo.done = !todo.done;
    
    // Save changes
    await saveTodos(todos);
    
    // Return updated todo (status 200 OK is default)
    res.json(todo);
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// Route 4: DELETE /api/todos/:id - Delete a todo (Bonus!)
// ============================================================================

/**
 * DELETE requests are used to remove resources
 * 
 * Example: DELETE http://localhost:3000/api/todos/1234567890
 */
app.delete('/api/todos/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const todos = await loadTodos();
    
    // Find index of todo to delete
    const index = todos.findIndex(t => t.id === id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    
    // Remove todo from array
    const deletedTodo = todos.splice(index, 1)[0];
    
    // Save changes
    await saveTodos(todos);
    
    // Return deleted todo
    res.json(deletedTodo);
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// PART 6: Error Handling Middleware
// ============================================================================

/**
 * ERROR HANDLING MIDDLEWARE
 * 
 * This is a special type of middleware that has 4 parameters (err, req, res, next).
 * Express recognizes it as error-handling middleware because of the 4 parameters.
 * 
 * It catches errors from:
 * - Route handlers that call next(err)
 * - Thrown errors in async route handlers
 * - Any unhandled errors
 * 
 * IMPORTANT: Error-handling middleware must be defined AFTER all routes!
 */
app.use((err, req, res, next) => {
  // Log the error for debugging (in production, use a proper logger)
  console.error('❌ Unexpected error:', err);
  
  // Send error response to client
  // Don't expose internal error details in production (security!)
  res.status(500).json({ 
    error: 'Internal Server Error',
    // In development, you might want to include error details:
    // message: err.message
  });
});

// ============================================================================
// PART 7: Starting the Server
// ============================================================================

/**
 * ENVIRONMENT VARIABLES
 * 
 * process.env contains environment variables
 * - PORT: Port number (can be set by hosting platform like Heroku)
 * - process.env.PORT || 3000: Use PORT if set, otherwise default to 3000
 * 
 * This allows the same code to work in different environments:
 * - Development: Uses port 3000
 * - Production: Uses port from environment (e.g., Heroku sets PORT=80)
 */
const PORT = process.env.PORT || 3000;

/**
 * app.listen() starts the HTTP server
 * 
 * Parameters:
 * - PORT: Port number to listen on
 * - Callback: Function called when server starts listening
 * 
 * This is NON-BLOCKING:
 * - The callback runs after the server is ready
 * - Other code can run while server is starting
 * - This demonstrates Node.js's event-driven, non-blocking nature
 */
app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log(`🚀 Server listening on http://localhost:${PORT}`);
  console.log('='.repeat(60));
  console.log('\nAvailable endpoints:');
  console.log(`  GET    http://localhost:${PORT}/api/todos`);
  console.log(`  POST   http://localhost:${PORT}/api/todos`);
  console.log(`  PUT    http://localhost:${PORT}/api/todos/:id`);
  console.log(`  DELETE http://localhost:${PORT}/api/todos/:id`);
  console.log(`\nFrontend: http://localhost:${PORT}/`);
  console.log('='.repeat(60));
});

/**
 * ============================================================================
 * SUMMARY: What You've Learned
 * ============================================================================
 * 
 * ✅ Express Framework:
 *    - Creating an Express app
 *    - Using middleware
 *    - Defining routes
 *    - Handling errors
 * 
 * ✅ REST API Design:
 *    - GET for reading
 *    - POST for creating
 *    - PUT for updating
 *    - DELETE for deleting
 * 
 * ✅ Async Programming:
 *    - Using async/await
 *    - Handling promises
 *    - Error handling in async code
 * 
 * ✅ File Operations:
 *    - Reading JSON files
 *    - Writing JSON files
 *    - Error handling
 * 
 * ✅ Node.js Concepts:
 *    - Modules (require)
 *    - Path manipulation
 *    - Environment variables
 *    - Event-driven architecture
 * 
 * 🎉 You've built a complete REST API server!
 */