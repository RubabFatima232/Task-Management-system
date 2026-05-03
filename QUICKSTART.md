# Quick Start Guide - Task Manager

## TL;DR - Get Running in 2 Minutes

### Terminal 1: Start Backend
```bash
cd backend
npm install
npm start
```

### Terminal 2 (or Browser): Open Frontend
Open `frontend/index.html` in your web browser

**Done!** Your task manager is now running.

---

## Detailed Steps

### Requirements
✅ Node.js installed (from https://nodejs.org/)

### Start Backend

```bash
# Navigate to backend folder
cd backend

# Install dependencies (first time only)
npm install

# Start server
npm start
```

Expected output:
```
Task Manager Backend running on http://localhost:5000
API documentation: http://localhost:5000/api/tasks
```

### Start Frontend

**Method 1: Direct (Easiest)**
- Navigate to: `frontend/index.html`
- Double-click the file
- It opens in your browser

**Method 2: Using HTTP Server**
```bash
# In backend terminal, press Ctrl+C to stop it
# OR open a new terminal

# Option A: Python (if installed)
cd frontend
python -m http.server 8000
# Visit: http://localhost:8000

# Option B: Node.js HTTP Server
cd frontend
npx http-server
```

---

## What You Can Do

✅ Add tasks with title and description
✅ Mark tasks as complete/incomplete  
✅ Delete tasks
✅ Filter tasks (All / Active / Completed)
✅ All data saved automatically

---

## Troubleshooting

**Port 5000 already in use?**
- Change PORT in `backend/server.js` line 6

**Frontend can't connect to backend?**
- Make sure backend is running (check Terminal 1)
- Check browser console: F12 → Console tab

**npm install not found?**
- Install Node.js from: https://nodejs.org/

---

## Stop Services

- **Backend:** In Terminal 1, press `Ctrl+C`
- **Frontend:** Just close the browser tab

Data is saved, everything persists!

---

## Explore the Code

- **Backend API:** `backend/server.js`
- **Frontend UI:** `frontend/index.html`
- **Frontend Style:** `frontend/style.css`
- **Frontend Logic:** `frontend/script.js`
- **Task Data:** `backend/tasks.json` (created automatically)

---

**Questions? See README.md for full documentation!**
