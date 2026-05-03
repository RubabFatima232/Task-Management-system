# Frontend-Backend Communication Guide

## 🔌 Architecture Overview

The Task Manager uses **async/await with fetch API** for smooth frontend-backend communication:

```
Frontend (HTML/CSS/JS)
    ↓
fetch() with async/await
    ↓
Backend (Express API on :5000)
    ↓
In-Memory Task Storage
    ↓
JSON Response with { success, data }
    ↓
Dynamic UI Update
```

---

## 📡 API Communication Pattern

### 1️⃣ **GET /api/tasks** - Load All Tasks

**Frontend Code:**
```javascript
async function fetchTasks() {
  try {
    showMessage('Loading tasks...', 'info');
    
    const response = await fetch(`${API_BASE_URL}/tasks`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    // Handle response: { success: true, data: [...] }
    if (result.success) {
      allTasks = result.data;
    } else {
      allTasks = [];
    }
    
    showMessage(`✓ Loaded ${allTasks.length} task(s)`, 'success');
    renderTasks();  // Update UI
    
  } catch (error) {
    console.error('Error fetching tasks:', error);
    showMessage('❌ Failed to connect to backend', 'error');
  }
}
```

**What Happens:**
1. ✅ Async function waits for response
2. ✅ Checks if response is OK (status 200)
3. ✅ Parses JSON response
4. ✅ Updates `allTasks` state
5. ✅ Shows success message to user
6. ✅ Re-renders task list in UI

**Triggered By:**
- Page load (DOMContentLoaded)
- User clicks "Load Tasks" button

---

### 2️⃣ **POST /api/tasks** - Create New Task

**Frontend Code:**
```javascript
async function handleAddTask() {
  const title = taskInput.value.trim();
  
  if (!title) {
    showMessage('❌ Please enter a task title', 'error');
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title,
        description: ''
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to add task');
    }
    
    const result = await response.json();
    
    if (result.success) {
      allTasks.push(result.data);  // Add to state
      taskInput.value = '';         // Clear input
      taskInput.focus();            // Focus for next task
      showMessage('✓ Task added successfully!', 'success');
      renderTasks();                // Update UI
    }
    
  } catch (error) {
    console.error('Error adding task:', error);
    showMessage(`❌ ${error.message}`, 'error');
  }
}
```

**Request Format:**
```javascript
{
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: "Learn React",
    description: ""
  })
}
```

**Response Format:**
```javascript
{
  success: true,
  data: {
    id: 1,
    title: "Learn React",
    description: "",
    completed: false,
    createdAt: "2026-05-02T10:30:00.000Z"
  }
}
```

**What Happens:**
1. ✅ Validates input (not empty)
2. ✅ Sends JSON data to backend
3. ✅ Waits for response
4. ✅ Adds new task to `allTasks` array
5. ✅ Clears input field
6. ✅ Shows success message
7. ✅ Re-renders list with new task

**Triggered By:**
- User clicks "Add Task" button
- User presses Enter in input field

---

### 3️⃣ **PUT /api/tasks/:id** - Toggle Task Completion

**Frontend Code:**
```javascript
async function toggleTask(taskId) {
  try {
    const task = allTasks.find(t => t.id === taskId);
    if (!task) return;
    
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        completed: !task.completed  // Toggle completion
      })
    });
    
    if (!response.ok) throw new Error('Failed to update task');
    
    const result = await response.json();
    
    if (result.success) {
      const index = allTasks.findIndex(t => t.id === taskId);
      allTasks[index] = result.data;  // Update state
      renderTasks();                   // Update UI
    }
    
  } catch (error) {
    console.error('Error toggling task:', error);
    showMessage(`❌ ${error.message}`, 'error');
  }
}
```

**What Happens:**
1. ✅ Finds task in state
2. ✅ Sends updated completion status
3. ✅ Receives updated task from backend
4. ✅ Updates local state
5. ✅ Re-renders UI with strikethrough effect

**Triggered By:**
- User clicks checkbox on task

---

### 4️⃣ **DELETE /api/tasks/:id** - Delete Task

**Frontend Code:**
```javascript
async function deleteTask(taskId) {
  if (!confirm('Are you sure?')) return;
  
  try {
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) throw new Error('Failed to delete');
    
    const result = await response.json();
    
    if (result.success) {
      allTasks = allTasks.filter(t => t.id !== taskId);  // Remove from state
      showMessage('✓ Task deleted', 'success');
      renderTasks();                                       // Update UI
    }
    
  } catch (error) {
    showMessage(`❌ ${error.message}`, 'error');
  }
}
```

**What Happens:**
1. ✅ Confirms deletion with user
2. ✅ Sends DELETE request
3. ✅ Removes task from local state
4. ✅ Shows success message
5. ✅ Re-renders list

**Triggered By:**
- User clicks "Delete" button on task

---

## 🔄 Dynamic UI Update Flow

### State Management Pattern

```javascript
// 1. Global state holds all data
let allTasks = [];

// 2. Update state from API response
allTasks.push(result.data);
allTasks[index] = updatedData;
allTasks = allTasks.filter(...);

// 3. Render UI based on state
function renderTasks() {
  const filteredTasks = getFilteredTasks();
  
  // 4. Build HTML from state
  taskList.innerHTML = filteredTasks.map(task => `
    <div class="task-item ${task.completed ? 'completed' : ''}">
      ...
    </div>
  `).join('');
}
```

### Update Triggers

| Action | State Update | UI Update |
|--------|--------------|-----------|
| Add Task | `allTasks.push()` | `renderTasks()` |
| Complete Task | `allTasks[i].completed = true` | `renderTasks()` |
| Delete Task | `allTasks.filter()` | `renderTasks()` |
| Filter Change | `currentFilter = 'active'` | `renderTasks()` |

---

## ⚡ Key Features

### ✅ Async/Await Implementation

Every API call uses modern async/await:
```javascript
async function() {
  try {
    const response = await fetch(url);
    const data = await response.json();
    // Update UI
  } catch (error) {
    // Handle error gracefully
  }
}
```

### ✅ Error Handling

```javascript
// Check HTTP status
if (!response.ok) {
  throw new Error(`HTTP error! status: ${response.status}`);
}

// Handle API errors
if (!result.success) {
  throw new Error(result.error);
}

// Try-catch for all API calls
try {
  // API logic
} catch (error) {
  showMessage(`❌ ${error.message}`, 'error');
}
```

### ✅ User Feedback

Every API action provides feedback:
```javascript
// Loading state
showMessage('Loading tasks...', 'info');

// Success state
showMessage('✓ Task added successfully!', 'success');

// Error state
showMessage('❌ Failed to connect to backend', 'error');
```

### ✅ Input Validation

```javascript
if (!title.trim()) {
  showMessage('❌ Please enter a task title', 'error');
  return;
}
```

### ✅ Response Format Handling

```javascript
// Consistent response format
{
  success: true,
  data: { /* actual data */ }
}

// Handle both old and new formats
if (result.success) {
  allTasks = result.data;
} else if (Array.isArray(result)) {
  allTasks = result;  // Backward compatibility
}
```

---

## 🚀 Testing Frontend-Backend Communication

### 1. **Start Backend**
```bash
cd backend
npm start
```

### 2. **Open Frontend**
- Double-click `frontend/index.html`

### 3. **Test Each Feature**

**Test GET /api/tasks:**
- Open page → Should load 0 tasks
- Click "Load Tasks" → Should show "Loaded 0 task(s)"

**Test POST /api/tasks:**
- Type "Test Task" → Click "Add Task"
- Should see task appear in list
- Check browser console for success message

**Test PUT /api/tasks/:id:**
- Click checkbox on task
- Task should get strikethrough
- Backend receives completion status

**Test DELETE /api/tasks/:id:**
- Click "Delete" on any task
- Confirm deletion
- Task disappears from UI

### 4. **Monitor Network Activity**
- Open browser DevTools: `F12`
- Go to "Network" tab
- Perform actions to see API requests

---

## 📊 API Response Examples

### GET /api/tasks
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Learn JavaScript",
      "description": "",
      "completed": false,
      "createdAt": "2026-05-02T10:30:00.000Z"
    }
  ]
}
```

### POST /api/tasks
```json
{
  "success": true,
  "data": {
    "id": 2,
    "title": "Build a project",
    "description": "",
    "completed": false,
    "createdAt": "2026-05-02T10:35:00.000Z"
  }
}
```

### PUT /api/tasks/:id
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Learn JavaScript",
    "description": "",
    "completed": true,
    "updatedAt": "2026-05-02T10:40:00.000Z"
  }
}
```

### DELETE /api/tasks/:id
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Learn JavaScript",
    "description": "",
    "completed": true
  }
}
```

---

## 🔧 Configuration

**API Base URL:**
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

To connect to a different server, change this URL:
```javascript
// Production
const API_BASE_URL = 'https://api.yourdomain.com/api';

// Different port
const API_BASE_URL = 'http://localhost:3000/api';
```

---

## 📝 Code Structure

```
frontend/
├── index.html          (DOM elements)
├── style.css           (Styling)
└── script.js
    ├── Configuration   (API_BASE_URL, state)
    ├── Event Listeners (User interactions)
    ├── API Functions   (fetch calls)
    │   ├── fetchTasks()
    │   ├── handleAddTask()
    │   ├── toggleTask()
    │   ├── deleteTask()
    │   └── clearCompleted()
    ├── UI Functions    (rendering)
    │   ├── renderTasks()
    │   ├── showMessage()
    │   └── formatDate()
    └── Utilities       (helpers)
        └── escapeHtml()
```

---

## 🎯 Summary

✅ **Async/Await** - Modern Promise handling
✅ **Fetch API** - Standard HTTP client
✅ **Error Handling** - Graceful failure recovery
✅ **User Feedback** - Clear messaging
✅ **Dynamic Updates** - Real-time UI changes
✅ **CORS Enabled** - Cross-origin communication
✅ **Input Validation** - Prevent invalid data
✅ **State Management** - Single source of truth

**Result:** Smooth, reliable frontend-backend communication! 🚀
