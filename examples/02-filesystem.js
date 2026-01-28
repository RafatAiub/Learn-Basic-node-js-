/**
 * ============================================================================
 * EXAMPLE 2: File System Operations in Node.js
 * ============================================================================
 * 
 * This file demonstrates how to work with files and directories in Node.js.
 * 
 * Key Concepts:
 * - Synchronous vs. Asynchronous file operations
 * - Reading and writing files
 * - Working with directories
 * - Error handling
 * - File paths and path manipulation
 */

const fs = require('fs');                    // Synchronous methods
const fsPromises = require('fs').promises;   // Promise-based (async/await)
const path = require('path');

console.log('=== File System Operations in Node.js ===\n');

// ============================================================================
// PART 1: Understanding Synchronous vs. Asynchronous
// ============================================================================

/**
 * Node.js provides two ways to do file operations:
 * 
 * 1. SYNCHRONOUS (blocking):
 *    - fs.readFileSync() - blocks until file is read
 *    - fs.writeFileSync() - blocks until file is written
 *    - Use sparingly! Blocks the entire event loop
 * 
 * 2. ASYNCHRONOUS (non-blocking):
 *    - fs.readFile() - uses callbacks
 *    - fsPromises.readFile() - returns a Promise
 *    - Preferred method! Doesn't block other operations
 */

// ============================================================================
// PART 2: Reading Files
// ============================================================================

async function demonstrateFileReading() {
  console.log('--- Reading Files ---\n');

  // Method 1: Synchronous (blocking) - NOT recommended for production
  try {
    const todosPath = path.join(__dirname, '..', 'data', 'todos.json');
    const dataSync = fs.readFileSync(todosPath, 'utf8');
    console.log('✅ Synchronous read successful');
    console.log('File content:', dataSync.substring(0, 100) + '...\n');
  } catch (error) {
    console.log('❌ Error reading file:', error.message);
  }

  // Method 2: Asynchronous with Promises (recommended)
  try {
    const todosPath = path.join(__dirname, '..', 'data', 'todos.json');
    const dataAsync = await fsPromises.readFile(todosPath, 'utf8');
    console.log('✅ Asynchronous read successful');
    console.log('File content:', dataAsync.substring(0, 100) + '...\n');
  } catch (error) {
    console.log('❌ Error reading file:', error.message);
  }

  // Method 3: Asynchronous with callbacks (older style)
  // fs.readFile(todosPath, 'utf8', (err, data) => {
  //   if (err) {
  //     console.error('Error:', err);
  //     return;
  //   }
  //   console.log('File content:', data);
  // });
}

// ============================================================================
// PART 3: Writing Files
// ============================================================================

async function demonstrateFileWriting() {
  console.log('--- Writing Files ---\n');

  const testFilePath = path.join(__dirname, 'test-file.txt');
  const content = `Hello from Node.js!
This file was created at: ${new Date().toISOString()}
Node.js version: ${process.version}`;

  try {
    // Write file asynchronously
    await fsPromises.writeFile(testFilePath, content, 'utf8');
    console.log('✅ File written successfully:', testFilePath);

    // Verify by reading it back
    const readBack = await fsPromises.readFile(testFilePath, 'utf8');
    console.log('✅ Verified - file content:');
    console.log(readBack);
    console.log('');

    // Clean up - delete the test file
    await fsPromises.unlink(testFilePath);
    console.log('✅ Test file deleted\n');
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

// ============================================================================
// PART 4: Working with Directories
// ============================================================================

async function demonstrateDirectories() {
  console.log('--- Working with Directories ---\n');

  try {
    // Get current directory
    const currentDir = process.cwd();
    console.log('Current working directory:', currentDir);

    // Read directory contents
    const examplesDir = __dirname;
    const files = await fsPromises.readdir(examplesDir);
    console.log('\nFiles in examples directory:');
    files.forEach(file => {
      console.log('  -', file);
    });

    // Check if path exists and what type it is
    const stats = await fsPromises.stat(examplesDir);
    console.log('\nDirectory stats:');
    console.log('  Is directory?', stats.isDirectory());
    console.log('  Is file?', stats.isFile());
    console.log('  Size:', stats.size, 'bytes');
    console.log('  Created:', stats.birthtime);
    console.log('');

  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

// ============================================================================
// PART 5: Appending to Files
// ============================================================================

async function demonstrateAppending() {
  console.log('--- Appending to Files ---\n');

  const logFilePath = path.join(__dirname, 'app.log');

  try {
    // Append data to a file (creates file if it doesn't exist)
    await fsPromises.appendFile(logFilePath, `[${new Date().toISOString()}] Application started\n`);
    await fsPromises.appendFile(logFilePath, `[${new Date().toISOString()}] User logged in\n`);
    await fsPromises.appendFile(logFilePath, `[${new Date().toISOString()}] Data processed\n`);

    // Read the log file
    const logContent = await fsPromises.readFile(logFilePath, 'utf8');
    console.log('Log file content:');
    console.log(logContent);

    // Clean up
    await fsPromises.unlink(logFilePath);
    console.log('✅ Log file deleted\n');
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

// ============================================================================
// PART 6: Error Handling Best Practices
// ============================================================================

async function demonstrateErrorHandling() {
  console.log('--- Error Handling ---\n');

  const nonExistentFile = path.join(__dirname, 'does-not-exist.txt');

  try {
    // This will throw an error
    await fsPromises.readFile(nonExistentFile, 'utf8');
  } catch (error) {
    // Check the error code (Node.js specific)
    if (error.code === 'ENOENT') {
      console.log('✅ Handled error: File not found (ENOENT)');
    } else {
      console.log('❌ Unexpected error:', error.message);
    }
  }

  // Check if file exists before reading
  try {
    const exists = await fsPromises.access(nonExistentFile)
      .then(() => true)
      .catch(() => false);

    if (exists) {
      const data = await fsPromises.readFile(nonExistentFile, 'utf8');
      console.log(data);
    } else {
      console.log('✅ File does not exist - handled gracefully\n');
    }
  } catch (error) {
    console.log('Error:', error.message);
  }
}

// ============================================================================
// PART 7: Working with JSON Files (Common Pattern)
// ============================================================================

async function demonstrateJSONFiles() {
  console.log('--- Working with JSON Files ---\n');

  const jsonFilePath = path.join(__dirname, '..', 'data', 'todos.json');

  try {
    // Read JSON file
    const jsonData = await fsPromises.readFile(jsonFilePath, 'utf8');
    const todos = JSON.parse(jsonData);
    console.log('✅ Loaded todos from JSON:');
    console.log(JSON.stringify(todos, null, 2));

    // Modify the data
    const newTodo = {
      id: Date.now(),
      text: 'Learn Node.js file system',
      done: false
    };
    todos.push(newTodo);

    // Write back to file (with pretty formatting)
    await fsPromises.writeFile(
      jsonFilePath,
      JSON.stringify(todos, null, 2),  // null, 2 = pretty print with 2 spaces
      'utf8'
    );
    console.log('\n✅ Added new todo and saved to file');

    // Restore original (empty array)
    await fsPromises.writeFile(jsonFilePath, '[]\n', 'utf8');
    console.log('✅ Restored original file\n');

  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  await demonstrateFileReading();
  await demonstrateFileWriting();
  await demonstrateDirectories();
  await demonstrateAppending();
  await demonstrateErrorHandling();
  await demonstrateJSONFiles();

  console.log('=== Summary ===');
  console.log('✅ Learned synchronous vs. asynchronous file operations');
  console.log('✅ Practiced reading and writing files');
  console.log('✅ Worked with directories');
  console.log('✅ Understood error handling patterns');
  console.log('✅ Saw JSON file operations (common in Node.js apps)');
  console.log('\nNext: Run examples/03-http-server.js to create a web server!');
}

// Run the main function
main().catch(console.error);

