const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// ============================================
// CORS CONFIGURATION
// ============================================

/**
 * WHY CORS IS NEEDED:
 * 
 * CORS (Cross-Origin Resource Sharing) is a security feature in web browsers
 * that prevents scripts from one origin (domain) from accessing resources
 * from another origin without explicit permission.
 * 
 * WITHOUT CORS:
 * - Browser blocks requests from frontend to backend if they're on different domains
 * - Frontend running on file:// or localhost:3000 cannot call localhost:5000
 * - Error: "No 'Access-Control-Allow-Origin' header is present..."
 * 
 * WITH CORS:
 * - Backend explicitly allows frontend to make cross-origin requests
 * - Frontend can safely communicate with the API
 * - Browser trusts the backend's permission
 * 
 * HOW IT WORKS:
 * 1. Browser sends OPTIONS preflight request before each real request
 * 2. Backend responds with CORS headers
 * 3. Browser checks if origin is allowed
 * 4. If allowed, browser permits the actual request (GET, POST, PUT, DELETE)
 */

const corsOptions = {
  // Allow requests from any origin (development mode)
  // For production, specify allowed origins: origin: ['https://yourdomain.com']
  origin: '*',
  
  // Allow these HTTP methods
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  
  // Allow these headers in requests
  allowedHeaders: ['Content-Type', 'Authorization'],
  
  // Allow credentials (cookies, auth headers)
  credentials: false,
  
  // Cache preflight requests for 24 hours
  maxAge: 86400
};

// Apply CORS middleware to all routes
// Middleware executes in order, so CORS must be FIRST
app.use(cors(corsOptions));
app.use(bodyParser.json());

// ============================================
// IN-MEMORY DATA STORAGE
// ============================================
let tasks = [];
let taskIdCounter = 1;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Generates a unique task ID
 */
const generateTaskId = () => {
  return taskIdCounter++;
};

/**
 * Validates task input
 */
const validateTaskInput = (data) => {
  if (!data.title || typeof data.title !== 'string') {
    return { valid: false, error: 'Title is required and must be a string' };
  }

  if (data.title.trim().length === 0) {
    return { valid: false, error: 'Title cannot be empty' };
  }

  return { valid: true };
};

/**
 * Creates a task object with metadata
 */
const createTask = (title, description = '') => {
  return {
    id: generateTaskId(),
    title: title.trim(),
    description: description.trim(),
    completed: false,
    createdAt: new Date().toISOString()
  };
};

// ============================================
// RESPONSE HELPERS
// ============================================

/**
 * Send success response
 */
const sendSuccess = (res, data, statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    data
  });
};

/**
 * Send error response
 */
const sendError = (res, message, statusCode = 400) => {
  res.status(statusCode).json({
    success: false,
    error: message
  });
};

// ============================================
// ROUTES
// ============================================

/**
 * GET /api/tasks
 * Returns all tasks
 */
app.get('/api/tasks', (req, res) => {
  try {
    sendSuccess(res, tasks);
  } catch (error) {
    sendError(res, 'Internal server error', 500);
  }
});

/**
 * POST /api/tasks
 * Creates a new task
 * Required body: { "title": "Task name" }
 * Optional body: { "description": "Task description" }
 */
app.post('/api/tasks', (req, res) => {
  try {
    const { title, description } = req.body;

    // Validate input
    const validation = validateTaskInput({ title });
    if (!validation.valid) {
      return sendError(res, validation.error, 400);
    }

    // Create and store new task
    const newTask = createTask(title, description);
    tasks.push(newTask);

    // Return created task
    sendSuccess(res, newTask, 201);
  } catch (error) {
    sendError(res, 'Internal server error', 500);
  }
});

/**
 * GET /api/tasks/:id
 * Returns a specific task by ID
 */
app.get('/api/tasks/:id', (req, res) => {
  try {
    const taskId = parseInt(req.params.id);

    if (isNaN(taskId)) {
      return sendError(res, 'Invalid task ID', 400);
    }

    const task = tasks.find(t => t.id === taskId);

    if (!task) {
      return sendError(res, 'Task not found', 404);
    }

    sendSuccess(res, task);
  } catch (error) {
    sendError(res, 'Internal server error', 500);
  }
});

/**
 * PUT /api/tasks/:id
 * Updates a task
 */
app.put('/api/tasks/:id', (req, res) => {
  try {
    const taskId = parseInt(req.params.id);

    if (isNaN(taskId)) {
      return sendError(res, 'Invalid task ID', 400);
    }

    const task = tasks.find(t => t.id === taskId);

    if (!task) {
      return sendError(res, 'Task not found', 404);
    }

    // Update allowed fields
    if (req.body.title !== undefined) {
      const validation = validateTaskInput({ title: req.body.title });
      if (!validation.valid) {
        return sendError(res, validation.error, 400);
      }
      task.title = req.body.title.trim();
    }

    if (req.body.description !== undefined) {
      task.description = req.body.description.trim();
    }

    if (req.body.completed !== undefined) {
      task.completed = Boolean(req.body.completed);
    }

    task.updatedAt = new Date().toISOString();

    sendSuccess(res, task);
  } catch (error) {
    sendError(res, 'Internal server error', 500);
  }
});

/**
 * DELETE /api/tasks/:id
 * Deletes a task
 */
app.delete('/api/tasks/:id', (req, res) => {
  try {
    const taskId = parseInt(req.params.id);

    if (isNaN(taskId)) {
      return sendError(res, 'Invalid task ID', 400);
    }

    const index = tasks.findIndex(t => t.id === taskId);

    if (index === -1) {
      return sendError(res, 'Task not found', 404);
    }

    const deletedTask = tasks.splice(index, 1);

    sendSuccess(res, deletedTask[0]);
  } catch (error) {
    sendError(res, 'Internal server error', 500);
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  sendSuccess(res, {
    status: 'OK',
    timestamp: new Date().toISOString(),
    tasksCount: tasks.length
  });
});

// ============================================
// ERROR HANDLING
// ============================================

/**
 * 404 handler for unknown routes
 * This middleware catches any requests to undefined routes
 */
app.use((req, res) => {
  sendError(res, 'Endpoint not found', 404);
});

/**
 * Global error handler
 * This middleware catches errors thrown in other middlewares or routes
 * IMPORTANT: Must have 4 parameters (err, req, res, next) for Express to recognize it
 */
app.use((err, req, res, next) => {
  console.error('Error:', err);
  sendError(res, 'Internal server error', 500);
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`\n✅ Task Manager Backend running on http://localhost:${PORT}`);
  console.log(`\n🔒 CORS Configuration:`);
  console.log(`   ✓ CORS Enabled - Frontend can make cross-origin requests`);
  console.log(`   ✓ Allowed Origins: * (all domains - development mode)`);
  console.log(`   ✓ Allowed Methods: GET, POST, PUT, DELETE, OPTIONS`);
  console.log(`   ✓ Allowed Headers: Content-Type, Authorization\n`);
  console.log(`📚 API Endpoints:`);
  console.log(`   GET    /api/tasks        - Get all tasks`);
  console.log(`   GET    /api/tasks/:id    - Get specific task`);
  console.log(`   POST   /api/tasks        - Create new task`);
  console.log(`   PUT    /api/tasks/:id    - Update task`);
  console.log(`   DELETE /api/tasks/:id    - Delete task`);
  console.log(`   GET    /api/health       - Health check\n`);
  console.log(`🌐 Frontend can now connect from any origin!\n`);
});
