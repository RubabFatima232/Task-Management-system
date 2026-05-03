// ============================================
// CONFIGURATION
// ============================================

const API_BASE_URL = 'http://localhost:5000/api';

// ============================================
// STATE
// ============================================

let allTasks = [];
let currentFilter = 'all';
let isLoading = false;  // Track if API operation in progress

// ============================================
// DOM ELEMENTS
// ============================================

const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const loadTasksBtn = document.getElementById('loadTasksBtn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const taskList = document.getElementById('taskList');
const statusMessage = document.getElementById('statusMessage');
const filterButtons = document.querySelectorAll('.filter-btn');
const taskCount = document.getElementById('taskCount');

// ============================================
// EVENT LISTENERS
// ============================================

// Add task on button click
addTaskBtn.addEventListener('click', handleAddTask);

// Add task on Enter key
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    handleAddTask();
  }
});

// Load tasks button
loadTasksBtn.addEventListener('click', fetchTasks);

// Clear completed button
clearCompletedBtn.addEventListener('click', clearCompleted);

// Filter buttons
filterButtons.forEach(btn => {
  btn.addEventListener('click', handleFilterChange);
});

// ============================================
// INITIALIZATION
// ============================================

// Load tasks when page loads
document.addEventListener('DOMContentLoaded', () => {
  fetchTasks();
});

// ============================================
// FETCH TASKS FROM API
// ============================================

async function fetchTasks() {
  // Prevent multiple simultaneous requests
  if (isLoading) return;
  
  isLoading = true;
  loadTasksBtn.disabled = true;
  loadTasksBtn.textContent = '⏳ Loading...';
  
  try {
    showMessage('📦 Loading tasks...', 'info');
    
    const response = await fetch(`${API_BASE_URL}/tasks`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    // Handle new response format: { success: true, data: [...] }
    if (result.success) {
      allTasks = result.data;
    } else if (Array.isArray(result)) {
      // Backward compatibility with old format
      allTasks = result;
    } else {
      allTasks = [];
    }
    
    // Success feedback
    showMessage(`✅ Loaded ${allTasks.length} task(s)`, 'success');
    renderTasks();
    
  } catch (error) {
    console.error('Error fetching tasks:', error);
    
    // Show detailed error message
    if (error.message.includes('Failed to fetch')) {
      showMessage('❌ Cannot connect to backend. Make sure it\'s running on port 5000.', 'error');
      taskList.innerHTML = '<p class="empty-message">⚠️ Cannot connect to backend</p>';
    } else {
      showMessage(`❌ Error: ${error.message}`, 'error');
      taskList.innerHTML = '<p class="empty-message">❌ Failed to load tasks</p>';
    }
  } finally {
    // Re-enable button regardless of success/failure
    isLoading = false;
    loadTasksBtn.disabled = false;
    loadTasksBtn.textContent = 'Load Tasks';
  }
}

// ============================================
// ADD NEW TASK
// ============================================

async function handleAddTask() {
  const title = taskInput.value.trim();
  
  // Validate input
  if (!title) {
    showMessage('❌ Please enter a task title', 'error');
    taskInput.focus();
    return;
  }
  
  // Prevent multiple simultaneous requests
  if (isLoading) return;
  
  // Show loading state
  isLoading = true;
  addTaskBtn.disabled = true;
  taskInput.disabled = true;
  const originalButtonText = addTaskBtn.textContent;
  addTaskBtn.textContent = '⏳ Adding...';
  
  try {
    showMessage('📝 Adding task...', 'info');
    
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
      throw new Error(errorData.error || `HTTP ${response.status}: Failed to add task`);
    }
    
    const result = await response.json();
    
    if (result.success && result.data) {
      // Add new task to state
      allTasks.push(result.data);
      
      // Clear input field
      taskInput.value = '';
      
      // Success feedback
      showMessage(`✅ Task added successfully!`, 'success');
      
      // Update UI
      renderTasks();
      
      // Focus for next task
      taskInput.focus();
    } else {
      throw new Error(result.error || 'Failed to add task - no data returned');
    }
    
  } catch (error) {
    console.error('Error adding task:', error);
    
    // Show user-friendly error message
    if (error.message.includes('Failed to fetch')) {
      showMessage('❌ Cannot connect to backend. Is it running on port 5000?', 'error');
    } else {
      showMessage(`❌ Error: ${error.message}`, 'error');
    }
  } finally {
    // Re-enable controls regardless of success/failure
    isLoading = false;
    addTaskBtn.disabled = false;
    taskInput.disabled = false;
    addTaskBtn.textContent = originalButtonText;
  }
}

// ============================================
// TOGGLE TASK COMPLETION
// ============================================

async function toggleTask(taskId) {
  try {
    const task = allTasks.find(t => t.id === taskId);
    if (!task) return;
    
    // Show loading state
    showMessage(`⏳ ${task.completed ? 'Marking incomplete...' : 'Marking complete...'}`, 'info');
    
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        completed: !task.completed
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP ${response.status}: Failed to update task`);
    }
    
    const result = await response.json();
    
    if (result.success && result.data) {
      const index = allTasks.findIndex(t => t.id === taskId);
      if (index !== -1) {
        allTasks[index] = result.data;
      }
      
      // Success feedback
      showMessage(`✅ Task ${result.data.completed ? 'completed' : 'reopened'}`, 'success');
      renderTasks();
    } else {
      throw new Error(result.error || 'Failed to update task');
    }
    
  } catch (error) {
    console.error('Error toggling task:', error);
    showMessage(`❌ Error: ${error.message}`, 'error');
  }
}

// ============================================
// DELETE TASK
// ============================================

async function deleteTask(taskId) {
  if (!confirm('Are you sure you want to delete this task?')) {
    return;
  }
  
  try {
    // Show loading state
    showMessage('⏳ Deleting task...', 'info');
    
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP ${response.status}: Failed to delete task`);
    }
    
    const result = await response.json();
    
    if (result.success) {
      allTasks = allTasks.filter(t => t.id !== taskId);
      showMessage('✅ Task deleted', 'success');
      renderTasks();
    } else {
      throw new Error(result.error || 'Failed to delete task');
    }
    
  } catch (error) {
    console.error('Error deleting task:', error);
    showMessage(`❌ Error: ${error.message}`, 'error');
  }
}

// ============================================
// CLEAR COMPLETED TASKS
// ============================================

async function clearCompleted() {
  const completedTasks = allTasks.filter(t => t.completed);
  
  if (completedTasks.length === 0) {
    showMessage('ℹ️ No completed tasks to clear', 'info');
    return;
  }
  
  if (!confirm(`Delete ${completedTasks.length} completed task(s)?`)) {
    return;
  }
  
  try {
    // Show loading state
    clearCompletedBtn.disabled = true;
    const originalText = clearCompletedBtn.textContent;
    clearCompletedBtn.textContent = `⏳ Clearing (0/${completedTasks.length})...`;
    
    showMessage('🧹 Clearing completed tasks...', 'info');
    
    let deletedCount = 0;
    let failedCount = 0;
    
    for (let i = 0; i < completedTasks.length; i++) {
      const task = completedTasks[i];
      
      try {
        const response = await fetch(`${API_BASE_URL}/tasks/${task.id}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          deletedCount++;
          allTasks = allTasks.filter(t => t.id !== task.id);
          
          // Update button with progress
          clearCompletedBtn.textContent = `⏳ Clearing (${deletedCount}/${completedTasks.length})...`;
        } else {
          failedCount++;
        }
      } catch (error) {
        failedCount++;
      }
    }
    
    // Show results
    if (deletedCount > 0 && failedCount === 0) {
      showMessage(`✅ Cleared ${deletedCount} completed task(s)`, 'success');
    } else if (deletedCount > 0) {
      showMessage(`⚠️ Cleared ${deletedCount} of ${completedTasks.length} tasks (${failedCount} failed)`, 'error');
    } else {
      showMessage('❌ Failed to clear completed tasks', 'error');
    }
    
    renderTasks();
    
  } catch (error) {
    console.error('Error clearing completed tasks:', error);
    showMessage(`❌ Error: ${error.message}`, 'error');
  } finally {
    // Re-enable button
    clearCompletedBtn.disabled = false;
    clearCompletedBtn.textContent = originalText;
  }
}

// ============================================
// FILTER TASKS
// ============================================

function handleFilterChange(e) {
  // Update active button
  filterButtons.forEach(btn => btn.classList.remove('active'));
  e.target.classList.add('active');
  
  // Update filter type
  const filterId = e.target.id;
  if (filterId === 'filterAll') {
    currentFilter = 'all';
  } else if (filterId === 'filterActive') {
    currentFilter = 'active';
  } else if (filterId === 'filterCompleted') {
    currentFilter = 'completed';
  }
  
  renderTasks();
}

// ============================================
// GET FILTERED TASKS
// ============================================

function getFilteredTasks() {
  switch (currentFilter) {
    case 'completed':
      return allTasks.filter(t => t.completed);
    case 'active':
      return allTasks.filter(t => !t.completed);
    default:
      return allTasks;
  }
}

// ============================================
// RENDER TASK LIST
// ============================================

function renderTasks() {
  const filteredTasks = getFilteredTasks();
  
  // Update task count
  const completedCount = allTasks.filter(t => t.completed).length;
  taskCount.textContent = `Total: ${allTasks.length} | Completed: ${completedCount}`;
  
  // Render tasks
  if (filteredTasks.length === 0) {
    const message = allTasks.length === 0 
      ? 'No tasks yet. Add one to get started!' 
      : 'No tasks matching this filter';
    taskList.innerHTML = `<p class="empty-message">${message}</p>`;
    return;
  }
  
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

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format ISO date to readable format
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Escape HTML special characters to prevent XSS
 */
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

/**
 * Show status/error/info messages with auto-hide
 * @param {string} message - Message to display
 * @param {string} type - Message type: 'info', 'success', 'error'
 */
function showMessage(message, type = 'info') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message show ${type}`;
  
  // Auto-hide after duration (longer for errors)
  const duration = type === 'error' ? 6000 : type === 'success' ? 4000 : 3000;
  
  setTimeout(() => {
    statusMessage.classList.remove('show');
  }, duration);
}
