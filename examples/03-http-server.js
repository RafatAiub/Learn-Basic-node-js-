/**
 * ============================================================================
 * EXAMPLE 3: Creating an HTTP Server (Without Frameworks)
 * ============================================================================
 * 
 * This file demonstrates how to create a web server using only Node.js
 * built-in modules - no Express, no frameworks, just pure Node.js!
 * 
 * Key Concepts:
 * - Creating an HTTP server
 * - Handling HTTP requests and responses
 * - Understanding request/response objects
 * - Routing (matching URLs to handlers)
 * - HTTP methods (GET, POST, etc.)
 * - Status codes and headers
 */

const http = require('http');
const url = require('url');              // Parse URLs
const querystring = require('querystring'); // Parse query strings
const fs = require('fs').promises;
const path = require('path');

// ============================================================================
// PART 1: Understanding the Basic HTTP Server
// ============================================================================

/**
 * http.createServer() creates a server that listens for HTTP requests.
 * 
 * The callback function receives:
 * - req: IncomingMessage object (the request)
 * - res: ServerResponse object (the response)
 * 
 * Every time someone makes a request, this callback runs.
 */

// ============================================================================
// PART 2: Simple Request Handler
// ============================================================================

function handleRequest(req, res) {
  // Extract information from the request
  const parsedUrl = url.parse(req.url, true);  // true = parse query string too
  const pathname = parsedUrl.pathname;         // e.g., "/api/users"
  const query = parsedUrl.query;               // e.g., { id: "123" }
  const method = req.method;                   // e.g., "GET", "POST"

  console.log(`${method} ${pathname}`, query);

  // Set response headers
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  // Write response based on the path
  if (pathname === '/') {
    res.statusCode = 200;
    res.end(`
      <h1>Welcome to Node.js HTTP Server!</h1>
      <p>This server was created without any frameworks.</p>
      <ul>
        <li><a href="/about">About</a></li>
        <li><a href="/api/hello">API Hello</a></li>
        <li><a href="/api/time">Current Time</a></li>
        <li><a href="/api/data?name=Node.js&version=18">Query Parameters Example</a></li>
      </ul>
    `);
  } else if (pathname === '/about') {
    res.statusCode = 200;
    res.end(`
      <h1>About This Server</h1>
      <p>This is a simple HTTP server built with Node.js core modules.</p>
      <p>Node.js version: ${process.version}</p>
      <a href="/">Back to Home</a>
    `);
  } else if (pathname === '/api/hello') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      message: 'Hello from Node.js!',
      timestamp: new Date().toISOString()
    }));
  } else if (pathname === '/api/time') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      currentTime: new Date().toISOString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }));
  } else if (pathname === '/api/data') {
    // Demonstrate query parameters
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      message: 'Query parameters received',
      query: query,
      receivedAt: new Date().toISOString()
    }));
  } else {
    // 404 - Not Found
    res.statusCode = 404;
    res.end(`
      <h1>404 - Page Not Found</h1>
      <p>The path "${pathname}" does not exist.</p>
      <a href="/">Back to Home</a>
    `);
  }
}

// ============================================================================
// PART 3: Advanced Handler with POST Support
// ============================================================================

async function handleRequestAdvanced(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  console.log(`${method} ${pathname}`);

  // Handle CORS (if needed for API)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight requests
  if (method === 'OPTIONS') {
    res.statusCode = 200;
    res.end();
    return;
  }

  // ========================================================================
  // ROUTING: Match URL patterns to handlers
  // ========================================================================

  // Route: GET /
  if (pathname === '/' && method === 'GET') {
    try {
      // Serve an HTML file
      const htmlPath = path.join(__dirname, '..', 'public', 'index.html');
      const html = await fs.readFile(htmlPath, 'utf8');
      res.setHeader('Content-Type', 'text/html');
      res.statusCode = 200;
      res.end(html);
    } catch (error) {
      res.statusCode = 500;
      res.end('Error loading page');
    }
    return;
  }

  // Route: GET /api/todos
  if (pathname === '/api/todos' && method === 'GET') {
    try {
      const todosPath = path.join(__dirname, '..', 'data', 'todos.json');
      const data = await fs.readFile(todosPath, 'utf8');
      const todos = JSON.parse(data);

      res.setHeader('Content-Type', 'application/json');
      res.statusCode = 200;
      res.end(JSON.stringify(todos));
    } catch (error) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Failed to load todos' }));
    }
    return;
  }

  // Route: POST /api/todos
  if (pathname === '/api/todos' && method === 'POST') {
    // Handle POST data (request body)
    let body = '';
    
    // Collect data chunks as they arrive
    req.on('data', chunk => {
      body += chunk.toString();
    });

    // When all data is received
    req.on('end', async () => {
      try {
        const newTodo = JSON.parse(body);
        
        // Validate
        if (!newTodo.text) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Missing "text" field' }));
          return;
        }

        // Read existing todos
        const todosPath = path.join(__dirname, '..', 'data', 'todos.json');
        const data = await fs.readFile(todosPath, 'utf8');
        const todos = JSON.parse(data);

        // Add new todo
        const todo = {
          id: Date.now(),
          text: newTodo.text,
          done: false
        };
        todos.push(todo);

        // Save back to file
        await fs.writeFile(todosPath, JSON.stringify(todos, null, 2));

        // Send response
        res.statusCode = 201;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(todo));
      } catch (error) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    });
    return;
  }

  // Route: GET /api/status
  if (pathname === '/api/status' && method === 'GET') {
    res.setHeader('Content-Type', 'application/json');
    res.statusCode = 200;
    res.end(JSON.stringify({
      status: 'Server is running',
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memory: process.memoryUsage()
    }));
    return;
  }

  // 404 - Not Found
  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    error: 'Not Found',
    path: pathname
  }));
}

// ============================================================================
// PART 4: Understanding Request and Response Objects
// ============================================================================

/**
 * REQUEST OBJECT (req):
 * - req.url: The URL path and query string
 * - req.method: HTTP method (GET, POST, PUT, DELETE, etc.)
 * - req.headers: Object containing all HTTP headers
 * - req.on('data'): Event emitted when request body data arrives
 * - req.on('end'): Event emitted when all data has been received
 * 
 * RESPONSE OBJECT (res):
 * - res.statusCode: HTTP status code (200, 404, 500, etc.)
 * - res.setHeader(name, value): Set an HTTP header
 * - res.write(data): Write data to response (can be called multiple times)
 * - res.end(data): End the response (optionally with data)
 * - res.writeHead(status, headers): Set status and headers at once
 */

// ============================================================================
// PART 5: Create and Start the Server
// ============================================================================

// Create the server
// Use handleRequestAdvanced for the full-featured version
const server = http.createServer(handleRequestAdvanced);

// Define the port
const PORT = process.env.PORT || 3001;  // Use 3001 to avoid conflict with Express server

// Start listening for requests
server.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('🚀 HTTP Server Started!');
  console.log('='.repeat(60));
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`\nTry these URLs:`);
  console.log(`  - http://localhost:${PORT}/`);
  console.log(`  - http://localhost:${PORT}/api/todos`);
  console.log(`  - http://localhost:${PORT}/api/status`);
  console.log(`\nPress Ctrl+C to stop the server`);
  console.log('='.repeat(60));
});

// ============================================================================
// PART 6: Understanding HTTP Status Codes
// ============================================================================

/**
 * Common HTTP Status Codes:
 * 
 * 2xx Success:
 * - 200 OK: Request succeeded
 * - 201 Created: Resource created successfully
 * 
 * 4xx Client Error:
 * - 400 Bad Request: Invalid request
 * - 404 Not Found: Resource doesn't exist
 * - 405 Method Not Allowed: HTTP method not supported
 * 
 * 5xx Server Error:
 * - 500 Internal Server Error: Server error
 * - 503 Service Unavailable: Server temporarily unavailable
 */

// ============================================================================
// PART 7: Error Handling
// ============================================================================

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use!`);
    console.log('Try using a different port or stop the other server.');
  } else {
    console.error('❌ Server error:', error);
  }
  process.exit(1);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n🛑 Shutting down server...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

// ============================================================================
// SUMMARY
// ============================================================================

/**
 * What you learned:
 * 
 * ✅ Created an HTTP server without frameworks
 * ✅ Handled different HTTP methods (GET, POST)
 * ✅ Parsed URLs and query parameters
 * ✅ Read request bodies
 * ✅ Set response headers and status codes
 * ✅ Implemented basic routing
 * ✅ Served static files
 * ✅ Handled errors gracefully
 * 
 * Next: Learn about async operations in examples/04-async-basics.js
 */

