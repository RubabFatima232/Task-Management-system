# Task Manager - Full Stack Project

A simple and elegant task management application built with Node.js/Express backend and vanilla HTML/CSS/JavaScript frontend.

## Features

✅ **Create Tasks** - Add new tasks with title and description
✅ **View Tasks** - See all your tasks in an organized list
✅ **Mark Complete** - Check off tasks as you complete them
✅ **Delete Tasks** - Remove tasks you no longer need
✅ **Filter Tasks** - View all, active, or completed tasks
✅ **Persistent Storage** - Tasks are saved to a JSON file
✅ **Responsive Design** - Works on desktop and mobile devices
✅ **RESTful API** - Clean API endpoints for task operations

## Project Structure

```
Task Management system/
├── backend/
│   ├── package.json          # Node dependencies
│   ├── server.js             # Express server
│   └── tasks.json            # Task data storage (auto-created)
├── frontend/
│   ├── index.html            # Main HTML file
│   ├── style.css             # Styling
│   └── script.js             # Frontend logic
└── README.md                 # This file
```

## Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- A modern web browser (Chrome, Firefox, Safari, Edge)

## Setup Instructions

### Step 1: Install Backend Dependencies

Navigate to the backend folder and install required packages:

```bash
cd backend
npm install
```

This will install:
- Express: Web server framework
- CORS: Enable cross-origin requests
- Body-parser: Parse JSON request bodies

### Step 2: Start the Backend Server

From the `backend` folder, run:

```bash
npm start
```

Or use:

```bash
node server.js
```

You should see:
```
Task Manager Backend running on http://localhost:5000
API documentation: http://localhost:5000/api/tasks
```

**Leave this terminal running!**

### Step 3: Open the Frontend

Open `frontend/index.html` in your web browser:

**Option A: Direct file access**
- Navigate to: `c:\Users\haroon traders\OneDrive\Desktop\Task Management system\frontend\index.html`
- Double-click to open in your default browser

**Option B: Using Python (if installed)**
From the `frontend` folder:
```bash
python -m http.server 8000
```
Then visit: `http://localhost:8000`

**Option C: Using Node.js**
From the `frontend` folder:
```bash
npx http-server
```

## API Endpoints

The backend provides the following REST API endpoints:

### Get All Tasks
```
GET http://localhost:5000/api/tasks
```

### Get Single Task
```
GET http://localhost:5000/api/tasks/:id
```

### Create Task
```
POST http://localhost:5000/api/tasks
Content-Type: application/json

{
  "title": "Task title",
  "description": "Task description (optional)",
  "completed": false
}
```

### Update Task
```
PUT http://localhost:5000/api/tasks/:id
Content-Type: application/json

{
  "title": "Updated title",
  "description": "Updated description",
  "completed": true
}
```

### Delete Task
```
DELETE http://localhost:5000/api/tasks/:id
```

### Health Check
```
GET http://localhost:5000/api/health
```

## Running Both Services

### Using Two Terminal Windows (Recommended)

**Terminal 1 - Start Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Open Frontend:**
- Open `frontend/index.html` in your browser

### Using Single Terminal (Sequential)

```bash
# Start backend (leave running)
cd backend
npm start

# In another window/terminal:
# Open frontend/index.html in your browser
```

## File Storage

Tasks are automatically saved to `backend/tasks.json`. This file:
- Is created automatically on first run
- Persists between server restarts
- Can be backed up or edited manually (with valid JSON)

Example `tasks.json`:
```json
[
  {
    "id": 1,
    "title": "Learn Node.js",
    "description": "Complete a Node.js tutorial",
    "completed": false,
    "createdAt": "2026-05-01T10:30:00.000Z"
  }
]
```

## Troubleshooting

### Problem: Frontend can't connect to backend

**Solution:**
- Verify backend is running on port 5000
- Check browser console for error messages (F12 in most browsers)
- Ensure no firewall is blocking localhost:5000

### Problem: `npm install` fails

**Solution:**
- Make sure Node.js is installed: `node --version`
- Try deleting `node_modules` folder and `package-lock.json`, then run `npm install` again
- Check internet connection

### Problem: Port 5000 already in use

**Solution:**
- Find what's using port 5000:
  ```bash
  netstat -ano | findstr :5000  # Windows
  lsof -i :5000                  # Mac/Linux
  ```
- Stop the conflicting process or change the PORT in `server.js`

### Problem: CORS errors in browser

**Solution:**
- Backend must be running first
- Check that backend is on `http://localhost:5000`
- Ensure CORS is enabled in `server.js`

## Development

### Making Changes

**Backend Changes:**
- Edit `server.js`
- Restart server: Ctrl+C then `npm start`

**Frontend Changes:**
- Edit `index.html`, `style.css`, or `script.js`
- Refresh browser (F5 or Cmd+R)

### Adding New Features

To add endpoints in `server.js`, follow the Express pattern:

```javascript
app.get('/api/new-endpoint', (req, res) => {
  res.json({ message: 'New endpoint' });
});
```

To call new endpoints from frontend `script.js`:

```javascript
const response = await fetch(`${API_BASE_URL}/new-endpoint`);
const data = await response.json();
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Notes

- Frontend is completely client-side (no build process needed)
- Backend uses file-based storage (suitable for small projects)
- All data is in-memory during server runtime
- Maximum recommended tasks: 10,000+ (file-based storage is sufficient)

## Security Notes

⚠️ **For Development Only**
- No authentication implemented
- No input validation on backend
- CORS allows all origins
- Not suitable for production

For production use, add:
- User authentication
- Input validation & sanitization
- HTTPS
- Database instead of file storage
- Rate limiting
- Error logging

## Next Steps

### Possible Enhancements

1. **User Authentication** - Add login/signup
2. **Database Integration** - Replace JSON with MongoDB/PostgreSQL
3. **Task Categories** - Organize tasks by category
4. **Due Dates** - Add deadlines and reminders
5. **Search/Sort** - Find tasks quickly
6. **Themes** - Light/dark mode toggle
7. **Export/Import** - Backup tasks
8. **Drag & Drop** - Reorder tasks
9. **Tags** - Add tags to tasks
10. **Notifications** - Desktop/email reminders

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, check:
- Browser console (F12) for error messages
- Backend console for server errors
- Verify backend is running on port 5000

## About

Built as a learning project for full-stack web development. Perfect for beginners learning Node.js, Express, and vanilla JavaScript!

---

**Happy task managing! 🚀**
