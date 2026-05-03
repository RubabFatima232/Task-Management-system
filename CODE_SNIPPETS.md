# Frontend-Backend Communication: Code Snippets

## 📋 Complete Working Examples

### 1. **GET /api/tasks - Fetch All Tasks**

```javascript
async function fetchTasks() {
  try {
    showMessage('Loading tasks...', 'info');
    
    // Make GET request to fetch all tasks
    const response = await fetch(`${API_BASE_URL}/tasks`);
    
    // Check if request was successful
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Parse JSON response
    const result = await response.json();
    
    // Update state with data from API
    if (result.success) {
      allTasks = result.data;
    } else if (Array.isArray(result)) {
      // Backward compatibility
      allTasks = result;
    } else {
      allTasks = [];
    }
    
    // Show success message
    showMessage(`✓ Loaded ${allTasks.length} task(s)`, 'success');
    
    // Update UI with new data
    renderTasks();
    
  } catch (error) {
    console.error('Error fetching tasks:', error);
    showMessage('❌ Failed to connect to backend. Make sure it\'s running on port 5000.', 'error');
    taskList.innerHTML = '<p class="empty-message">Cannot connect to backend</p>';
  }
}
```

**Triggered By:**
- Page load: `document.addEventListener('DOMContentLoaded', () => { fetchTasks(); })`
- "Load Tasks" button: `loadTasksBtn.addEventListener('click', fetchTasks)`

---

### 2. **POST /api/tasks - Create New Task**

```javascript
async function handleAddTask() {
  // Get user input
  const title = taskInput.value.trim();
  
  // Validate input
  if (!title) {
    showMessage('❌ Please enter a task title', 'error');
    taskInput.focus();
    return;
  }
  
  try {
    // Make POST request to create new task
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
    
    // Check if request was successful
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to add task');
    }
    
    // Parse response
    const result = await response.json();
    
    // Update state and UI only if successful
    if (result.success) {
      // Add new task to state
      allTasks.push(result.data);
      
      // Clear input field
      taskInput.value = '';
      
      // Focus back on input for next task
      taskInput.focus();
      
      // Show success message
      showMessage('✓ Task added successfully!', 'success');
      
      // Update UI
      renderTasks();
    } else {
      throw new Error(result.error || 'Failed to add task');
    }
    
  } catch (error) {
    console.error('Error adding task:', error);
    showMessage(`❌ ${error.message}`, 'error');
  }
}
```

**Request Body Example:**
```javascript
{
  "title": "Learn async/await",
  "description": ""
}
```

**Response Example:**
```javascript
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Learn async/await",
    "description": "",
    "completed": false,
    "createdAt": "2026-05-02T01:20:00.000Z"
  }
}
```

**Triggered By:**
- Click button: `addTaskBtn.addEventListener('click', handleAddTask)`
- Press Enter: `taskInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleAddTask(); })`

---

### 3. **PUT /api/tasks/:id - Toggle Task Completion**

```javascript
async function toggleTask(taskId) {
  try {
    // Find task in state
    const task = allTasks.find(t => t.id === taskId);
    if (!task) return;
    
    // Make PUT request to update task
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        completed: !task.completed  // Toggle the completed status
      })
    });
    
    // Check if request was successful
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to update task');
    }
    
    // Parse response
    const result = await response.json();
    
    // Update state and UI only if successful
    if (result.success) {
      // Find and update task in state
      const index = allTasks.findIndex(t => t.id === taskId);
      if (index !== -1) {
        allTasks[index] = result.data;
      }
      
      // Update UI
      renderTasks();
    } else {
      throw new Error(result.error || 'Failed to update task');
    }
    
  } catch (error) {
    console.error('Error toggling task:', error);
    showMessage(`❌ ${error.message}`, 'error');
  }
}
```

**Request Body Example:**
```javascript
{
  "completed": true
}
```

**Response Example:**
```javascript
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Learn async/await",
    "description": "",
    "completed": true,
    "updatedAt": "2026-05-02T01:21:00.000Z"
  }
}
```

**Triggered By:**
- Checkbox click: `<input type="checkbox" onchange="toggleTask(${task.id})" />`

---

### 4. **DELETE /api/tasks/:id - Delete Task**

```javascript
async function deleteTask(taskId) {
  // Confirm deletion with user
  if (!confirm('Are you sure you want to delete this task?')) {
    return;
  }
  
  try {
    // Make DELETE request to remove task
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'DELETE'
    });
    
    // Check if request was successful
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete task');
    }
    
    // Parse response
    const result = await response.json();
    
    // Update state and UI only if successful
    if (result.success) {
      // Remove task from state
      allTasks = allTasks.filter(t => t.id !== taskId);
      
      // Show success message
      showMessage('✓ Task deleted', 'success');
      
      // Update UI
      renderTasks();
    } else {
      throw new Error(result.error || 'Failed to delete task');
    }
    
  } catch (error) {
    console.error('Error deleting task:', error);
    showMessage(`❌ ${error.message}`, 'error');
  }
}
```

**Response Example:**
```javascript
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Learn async/await",
    "deleted": true
  }
}
```

**Triggered By:**
- Delete button: `<button onclick="deleteTask(${task.id})">Delete</button>`

---

### 5. **Dynamic UI Update: renderTasks()**

```javascript
function renderTasks() {
  // Get tasks based on current filter
  const filteredTasks = getFilteredTasks();
  
  // Update task count display
  const completedCount = allTasks.filter(t => t.completed).length;
  taskCount.textContent = `Total: ${allTasks.length} | Completed: ${completedCount}`;
  
  // Show empty state if no tasks
  if (filteredTasks.length === 0) {
    const message = allTasks.length === 0 
      ? 'No tasks yet. Add one to get started!' 
      : 'No tasks matching this filter';
    taskList.innerHTML = `<p class="empty-message">${message}</p>`;
    return;
  }
  
  // Build HTML for each task
  taskList.innerHTML = filteredTasks.map(task => `
    <div class="task-item ${task.completed ? 'completed' : ''}">
      <input 
        type="checkbox" 
        class="task-checkbox" 
        ${task.completed ? 'checked' : ''}
        onchange="toggleTask(${task.id})"
      >
      <div class="task-content">
        <span class="task-text">${escapeHtml(task.title)}</span>
        <span class="task-time">Created: ${formatDate(task.createdAt)}</span>
      </div>
      <div class="task-actions">
        <button class="btn btn-delete" onclick="deleteTask(${task.id})">Delete</button>
      </div>
    </div>
  `).join('');
}
```

**What This Does:**
1. Gets filtered tasks based on current filter (All/Active/Completed)
2. Updates task statistics
3. Shows empty message if no tasks
4. Generates HTML for each task
5. Updates DOM with new HTML

---

### 6. **Utility Functions**

#### Format Date
```javascript
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
// Output: "May 2, 01:20 PM"
```

#### Escape HTML (Security)
```javascript
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}
// Prevents XSS attacks
```

#### Show Messages
```javascript
function showMessage(message, type = 'info') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message show ${type}`;
  
  // Auto-hide after 4 seconds
  setTimeout(() => {
    statusMessage.classList.remove('show');
  }, 4000);
}

// Usage:
// showMessage('✓ Task added!', 'success')
// showMessage('❌ Error occurred', 'error')
// showMessage('Loading...', 'info')
```

---

## 🔄 Complete Request/Response Cycle

### Example: Add Task → Backend → Update UI

**Step 1: User adds task**
```javascript
User types "Learn React" and clicks "Add Task"
```

**Step 2: Frontend sends POST request**
```javascript
const response = await fetch('http://localhost:5000/api/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: "Learn React",
    description: ""
  })
});
```

**Step 3: Backend processes request**
```
Express API receives POST /api/tasks
Validates input: title is required and not empty
Creates task object: { id: 1, title: "Learn React", completed: false, ... }
Stores in memory: tasks.push(newTask)
Returns response: { success: true, data: newTask }
```

**Step 4: Frontend receives response**
```javascript
const result = await response.json();
// result = { success: true, data: { id: 1, title: "Learn React", ... } }
```

**Step 5: Frontend updates state**
```javascript
allTasks.push(result.data);
// allTasks = [{ id: 1, title: "Learn React", ... }]
```

**Step 6: Frontend updates UI**
```javascript
renderTasks();
// DOM updated with new task element
```

**Step 7: User sees task**
```
✓ New task appears in task list
✓ Input field cleared
✓ Success message shown
✓ Task count updated
```

---

## ⚡ Error Handling Examples

### Handle Network Error
```javascript
try {
  const response = await fetch(url);
  // ...
} catch (error) {
  console.error('Network error:', error);
  showMessage('❌ Failed to connect to backend', 'error');
}
```

### Handle HTTP Error
```javascript
const response = await fetch(url);
if (!response.ok) {
  // Response was successful but status is not 200-299
  console.error(`HTTP ${response.status}`);
  throw new Error('HTTP error! status: ' + response.status);
}
```

### Handle API Error
```javascript
const result = await response.json();
if (!result.success) {
  // API returned error in data
  throw new Error(result.error);
}
```

### Handle Missing Data
```javascript
const task = allTasks.find(t => t.id === taskId);
if (!task) {
  console.error('Task not found');
  return;
}
```

---

## 📊 State Management Pattern

```javascript
// 1. Initialize state
let allTasks = [];
let currentFilter = 'all';

// 2. Update from API GET
allTasks = result.data;

// 3. Update from API POST
allTasks.push(result.data);

// 4. Update from API PUT
allTasks[index] = result.data;

// 5. Update from API DELETE
allTasks = allTasks.filter(t => t.id !== deletedId);

// 6. Filter locally (no API call)
const filtered = allTasks.filter(t => !t.completed);

// 7. Always re-render after state change
renderTasks();
```

---

## 🎯 Best Practices Used

✅ **Always validate input before sending**
```javascript
if (!title.trim()) {
  showMessage('❌ Please enter a task title', 'error');
  return;
}
```

✅ **Always check response status**
```javascript
if (!response.ok) {
  throw new Error('Failed to fetch');
}
```

✅ **Always parse JSON**
```javascript
const result = await response.json();
```

✅ **Always check API success flag**
```javascript
if (!result.success) {
  throw new Error(result.error);
}
```

✅ **Always show user feedback**
```javascript
showMessage('✓ Task added successfully!', 'success');
```

✅ **Always update state before rendering**
```javascript
allTasks.push(newTask);  // Update state
renderTasks();            // Then render
```

---

## 🧪 Testing API Calls

### Test in Browser Console
```javascript
// Test fetch
fetch('http://localhost:5000/api/tasks')
  .then(r => r.json())
  .then(d => console.log(d))

// Test POST
fetch('http://localhost:5000/api/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Test' })
})
  .then(r => r.json())
  .then(d => console.log(d))
```

### Test with curl
```bash
# Get all tasks
curl http://localhost:5000/api/tasks

# Add task
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Task"}'

# Update task
curl -X PUT http://localhost:5000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Delete task
curl -X DELETE http://localhost:5000/api/tasks/1
```

---

**All these patterns are implemented and working in your Task Manager!** 🚀
