# Frontend API Integration Quick Reference

## 🚀 Quick Start

**Backend:** Running on `http://localhost:5000`
**Frontend:** Open `frontend/index.html` in browser

---

## 📋 API Endpoints Quick Reference

### Load Tasks
```javascript
// GET /api/tasks - Fetch all tasks
async function fetchTasks() {
  const response = await fetch('http://localhost:5000/api/tasks');
  const result = await response.json();
  console.log(result.data); // Array of tasks
}
```

### Add Task
```javascript
// POST /api/tasks - Create new task
async function addTask(title) {
  const response = await fetch('http://localhost:5000/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description: '' })
  });
  const result = await response.json();
  console.log(result.data); // New task object
}
```

### Update Task
```javascript
// PUT /api/tasks/:id - Mark task complete/incomplete
async function updateTask(taskId, completed) {
  const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed })
  });
  const result = await response.json();
  console.log(result.data); // Updated task
}
```

### Delete Task
```javascript
// DELETE /api/tasks/:id - Remove task
async function deleteTask(taskId) {
  const response = await fetch(`http://localhost:5000/api/tasks/${taskId}`, {
    method: 'DELETE'
  });
  const result = await response.json();
  console.log(result.data); // Deleted task
}
```

---

## 🎯 Response Format

All responses follow this format:
```javascript
{
  success: true,        // Boolean: operation succeeded?
  data: {              // Actual data or null on error
    id: 1,
    title: "Task name",
    description: "",
    completed: false,
    createdAt: "2026-05-02T10:30:00.000Z"
  }
}
```

On error:
```javascript
{
  success: false,
  error: "Error message describing what went wrong"
}
```

---

## ⚡ Common Patterns

### Pattern 1: Fetch and Update State
```javascript
async function loadData() {
  try {
    const response = await fetch('/api/tasks');
    if (!response.ok) throw new Error('Failed to fetch');
    
    const result = await response.json();
    if (result.success) {
      allTasks = result.data;  // Update state
      renderTasks();           // Update UI
    }
  } catch (error) {
    console.error(error);
    showError('Failed to load');
  }
}
```

### Pattern 2: Add Item and Update List
```javascript
async function addItem(title) {
  try {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    
    const result = await response.json();
    if (result.success) {
      allTasks.push(result.data);  // Add to state
      renderTasks();               // Update UI
      inputField.value = '';       // Clear input
    }
  } catch (error) {
    showError('Failed to add item');
  }
}
```

### Pattern 3: Delete with Confirmation
```javascript
async function removeItem(itemId) {
  if (!confirm('Delete this item?')) return;
  
  try {
    const response = await fetch(`/api/tasks/${itemId}`, {
      method: 'DELETE'
    });
    
    const result = await response.json();
    if (result.success) {
      allTasks = allTasks.filter(t => t.id !== itemId);  // Remove
      renderTasks();                                      // Update UI
    }
  } catch (error) {
    showError('Failed to delete');
  }
}
```

---

## 🛡️ Error Handling

### Check Response Status
```javascript
const response = await fetch(url);
if (!response.ok) {
  console.error(`HTTP ${response.status}`);
}
```

### Parse Error Messages
```javascript
try {
  const response = await fetch(url);
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error);  // Use API error message
  }
} catch (error) {
  console.error(error.message);
}
```

### Timeout Handling
```javascript
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 5000);

try {
  const response = await fetch(url, { signal: controller.signal });
} catch (error) {
  if (error.name === 'AbortError') {
    console.error('Request timeout');
  }
} finally {
  clearTimeout(timeout);
}
```

---

## 🔍 Debugging

### Log API Calls
```javascript
console.log('Request:', {
  url: 'http://localhost:5000/api/tasks',
  method: 'POST',
  body: { title: 'Test' }
});

console.log('Response:', result);
```

### Use Browser DevTools
1. Press `F12` to open DevTools
2. Go to "Network" tab
3. Perform API action
4. Click request to see details:
   - Headers sent
   - Request body
   - Response data
   - Status code

### Test API Directly
```bash
# Get all tasks
curl http://localhost:5000/api/tasks

# Add task
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Test"}'

# Get health check
curl http://localhost:5000/api/health
```

---

## 📊 State Management

### Initialize State
```javascript
let allTasks = [];      // All tasks from API
let currentFilter = 'all';  // Filter state
```

### Update State Patterns
```javascript
// Add item
allTasks.push(newItem);

// Remove item
allTasks = allTasks.filter(t => t.id !== itemId);

// Update item
const index = allTasks.findIndex(t => t.id === itemId);
allTasks[index] = updatedItem;

// Get subset
const activeTasks = allTasks.filter(t => !t.completed);
```

### Keep UI in Sync
```javascript
// Always update state first
allTasks.push(newTask);

// Then re-render
renderTasks();

// Never: renderTasks() first, then update state
```

---

## 🎨 UI Update Pattern

### Re-render Everything
```javascript
function renderTasks() {
  // Get filtered tasks
  const filtered = getFilteredTasks();
  
  // Update stats
  updateStats();
  
  // Generate HTML
  const html = filtered.map(task => `
    <div class="task-item">
      ...
    </div>
  `).join('');
  
  // Replace DOM
  taskList.innerHTML = html;
}
```

### Update Specific Element
```javascript
// For efficiency, update only changed element
const taskElement = document.querySelector(`[data-id="${taskId}"]`);
if (taskElement) {
  taskElement.classList.add('completed');
}
```

---

## 🚨 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| 404 errors | Check API endpoints in backend/server.js |
| CORS errors | Make sure CORS middleware is enabled in backend |
| UI not updating | Call `renderTasks()` after state change |
| Duplicate tasks | Clear input field: `input.value = ''` |
| Old data showing | Always fetch fresh data from API |
| Checkbox not working | Ensure `onchange` handler calls `toggleTask()` |

---

## ✅ Checklist for API Integration

- [x] Backend running on port 5000
- [x] Frontend can fetch `/api/tasks`
- [x] Frontend can POST to `/api/tasks`
- [x] Frontend can PUT to `/api/tasks/:id`
- [x] Frontend can DELETE `/api/tasks/:id`
- [x] CORS enabled for cross-origin requests
- [x] Error handling on all API calls
- [x] UI updates after each API call
- [x] Input validation before sending
- [x] User feedback messages (loading, success, error)

---

## 🎓 Learning Resources

**In This Project:**
- See `script.js` for complete implementations
- See `FRONTEND_BACKEND_COMMUNICATION.md` for detailed guide
- Check browser DevTools Network tab to see real requests

**External Resources:**
- MDN: [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- MDN: [Async/Await](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous/Promises)
- MDN: [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)

---

## 🚀 Next Steps

**Extend the API:**
```javascript
// Add search
fetch('/api/tasks?search=learn');

// Add pagination
fetch('/api/tasks?page=1&limit=10');

// Add sorting
fetch('/api/tasks?sort=createdAt&order=desc');
```

**Improve Frontend:**
```javascript
// Add loading spinner
showLoader();
const data = await fetch(url);
hideLoader();

// Add optimistic updates
updateUI(optimisticData);
const data = await fetch(url);  // Verify with server
```

---

**Happy coding!** 🎉
