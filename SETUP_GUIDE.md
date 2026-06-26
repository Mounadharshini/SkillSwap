# SkillSwap — Complete Setup & Run Guide
## DevFusion 3.0 | Problem Statement #26ENSS3

---

## WHAT YOU GET

```
skillswap/
├── backend/                    ← Node.js + Express + Socket.IO
│   ├── config/
│   │   └── db.js               ← MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   ← Register / Login / Me
│   │   ├── userController.js   ← Profile, Matching, Leaderboard
│   │   ├── sessionController.js← Schedule, Review, Complete
│   │   └── chatController.js   ← Messages, Conversations
│   ├── middleware/
│   │   └── auth.js             ← JWT protect + generateToken
│   ├── models/
│   │   ├── User.js             ← User schema + badge logic
│   │   ├── Match.js            ← Match pairs
│   │   ├── Session.js          ← Sessions + reviews
│   │   └── Message.js          ← Chat messages
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── sessionRoutes.js
│   │   └── chatRoutes.js
│   ├── socket/
│   │   └── socketHandler.js    ← Real-time WebSocket logic
│   ├── server.js               ← Main entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/                   ← React 18
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   └── Layout/
        │       ├── Navbar.js
        │       └── Navbar.css
        ├── context/
        │   ├── AuthContext.js  ← Auth state + login/register
        │   └── SocketContext.js← Socket.IO client
        ├── pages/
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── DashboardPage.js
        │   ├── ProfilePage.js  ← Skill builder
        │   ├── MatchesPage.js  ← Smart matching UI
        │   ├── SkillsPage.js   ← Browse all skills
        │   ├── ChatPage.js     ← Real-time chat
        │   ├── SessionsPage.js ← Schedule + review
        │   └── LeaderboardPage.js
        ├── utils/
        │   ├── api.js          ← Axios instance
        │   └── helpers.js      ← Formatters, constants
        ├── App.js              ← Routes
        ├── index.js
        ├── index.css           ← Global design system
        └── package.json
```

---

## PREREQUISITES — INSTALL THESE FIRST

### 1. Node.js (v18 or above)
- Download from https://nodejs.org → choose **LTS** version
- After install, verify in terminal:
  ```
  node --version    ← should show v18.x.x or higher
  npm --version     ← should show 9.x.x or higher
  ```

### 2. MongoDB (Community Edition)
- Download from https://www.mongodb.com/try/download/community
- Install and start the MongoDB service
- **OR** use MongoDB Atlas (free cloud):
  1. Go to https://cloud.mongodb.com
  2. Create free cluster
  3. Get connection string like: `mongodb+srv://user:pass@cluster.mongodb.net/skillswap`

### 3. VS Code
- Download from https://code.visualstudio.com
- Recommended extensions to install:
  - **ES7+ React/Redux/React-Native snippets**
  - **Prettier - Code formatter**
  - **MongoDB for VS Code**
  - **Thunder Client** (for testing APIs)

---

## STEP-BY-STEP SETUP IN VS CODE

### STEP 1 — Open VS Code and create the project folder

1. Open VS Code
2. Press `Ctrl+`` ` (backtick) to open the **integrated terminal**
3. Navigate to where you want the project:
   ```bash
   cd Desktop
   ```
4. The `skillswap/` folder was provided — open it:
   - Go to **File → Open Folder** → select the `skillswap` folder
   - OR in terminal: `code skillswap`

---

### STEP 2 — Set up the Backend

In the VS Code terminal:

```bash
# Navigate into backend folder
cd backend

# Install all backend dependencies
npm install
```

This installs:
| Package | Purpose |
|---------|---------|
| `express` | Web framework |
| `mongoose` | MongoDB ORM |
| `bcryptjs` | Password hashing |
| `jsonwebtoken` | JWT auth tokens |
| `socket.io` | Real-time WebSocket |
| `cors` | Cross-origin requests |
| `dotenv` | Environment variables |
| `express-validator` | Input validation |
| `nodemon` | Auto-restart on save (dev) |

**Create your .env file:**

```bash
# In the backend folder, create a .env file
```

In VS Code, right-click the `backend` folder → **New File** → name it `.env`

Paste this inside:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillswap
JWT_SECRET=skillswap_super_secret_key_2024
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

> If using MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

---

### STEP 3 — Set up the Frontend

Open a **new terminal** in VS Code (`Ctrl+Shift+`` `):

```bash
# From the skillswap root
cd frontend

# Install all frontend dependencies
npm install
```

This installs:
| Package | Purpose |
|---------|---------|
| `react` + `react-dom` | UI framework |
| `react-router-dom` | Page routing |
| `socket.io-client` | Real-time chat |
| `axios` | HTTP requests |
| `react-hot-toast` | Notifications |
| `date-fns` | Date formatting |

---

### STEP 4 — Run the App (Two terminals side-by-side)

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 SkillSwap server running on port 5000
🌐 API: http://localhost:5000/api
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
```

Browser opens automatically at **http://localhost:3000** 🎉

---

## HOW TO CREATE ALL FILES MANUALLY IN VS CODE

If you're creating files by hand (not copying), follow this exact sequence:

### Backend files — in order:

```
Right-click backend/ → New File:
  1. .env                          ← environment variables
  2. server.js                     ← main entry
  3. config/db.js                  ← MongoDB connect
  4. models/User.js                ← User + Badge + Rating schema
  5. models/Match.js               ← Match pairs schema
  6. models/Session.js             ← Sessions + Reviews schema
  7. models/Message.js             ← Chat message schema
  8. middleware/auth.js            ← JWT protect middleware
  9. controllers/authController.js
  10. controllers/userController.js
  11. controllers/sessionController.js
  12. controllers/chatController.js
  13. routes/authRoutes.js
  14. routes/userRoutes.js
  15. routes/sessionRoutes.js
  16. routes/chatRoutes.js
  17. socket/socketHandler.js
```

### Frontend files — in order:

```
Right-click frontend/src/ → New File:
  1. index.css                     ← global styles + design tokens
  2. index.js                      ← React entry point
  3. App.js                        ← routes + providers
  4. utils/api.js                  ← axios instance
  5. utils/helpers.js              ← formatters, constants
  6. context/AuthContext.js        ← login/register/logout state
  7. context/SocketContext.js      ← socket.io client
  8. components/Layout/Navbar.js
  9. components/Layout/Navbar.css
  10. pages/LoginPage.js + AuthPages.css
  11. pages/RegisterPage.js
  12. pages/DashboardPage.js + DashboardPage.css
  13. pages/ProfilePage.js + ProfilePage.css
  14. pages/MatchesPage.js + MatchesPage.css
  15. pages/SkillsPage.js + SkillsPage.css
  16. pages/ChatPage.js + ChatPage.css
  17. pages/SessionsPage.js + SessionsPage.css
  18. pages/LeaderboardPage.js + LeaderboardPage.css
  19. public/index.html
```

---

## API ENDPOINTS REFERENCE

### Auth
```
POST   /api/auth/register    → Create account
POST   /api/auth/login       → Get JWT token
GET    /api/auth/me          → Get current user (protected)
```

### Users
```
PUT    /api/users/profile    → Update profile + skills
GET    /api/users/matches    → Smart match list (ranked)
GET    /api/users/skills     → Browse all users' skills
GET    /api/users/leaderboard→ Top contributors
GET    /api/users/:id        → View a user profile
```

### Sessions
```
POST   /api/sessions         → Schedule a session
GET    /api/sessions         → My sessions (teaching + learning)
PUT    /api/sessions/:id     → Update status / add meeting link
POST   /api/sessions/:id/review → Submit 1-5 star review
```

### Chat
```
POST   /api/chat/match-request  → Connect with a match
GET    /api/chat/conversations  → All my conversations
GET    /api/chat/:matchId       → Messages in a conversation
POST   /api/chat/send           → Send message (HTTP fallback)
```

### WebSocket Events (Socket.IO)
```
Client emits:
  chat:join      → Join a match room
  chat:message   → Send a real-time message
  chat:typing    → Typing indicator

Server emits:
  chat:message       → New message to room
  chat:typing        → Typing indicator to room
  chat:notification  → Notification to offline user
  user:online        → User connected
  user:offline       → User disconnected
  session:new        → Session scheduled notification
```

---

## TESTING THE APP — WALKTHROUGH

1. **Register** two accounts (open two browser tabs or use Incognito)
   - Account A: name=Arjun, skills offered=Python, skills wanted=UI Design
   - Account B: name=Priya, skills offered=UI Design, skills wanted=Python

2. **Update Profile** for both — go to Profile page and add skills with proficiency levels

3. **Check Matches** — go to Matches page. Both should see each other as "Mutual 🔄" match with high score

4. **Connect** — click "Connect & Chat" on the match

5. **Chat** — open Chat page in both browser tabs. Send messages — they appear in real time!

6. **Schedule Session** — in Sessions page, click "+ Schedule Session", select the connection, add meeting link (e.g. a Google Meet URL)

7. **Mark Complete** — after the session, mark it as completed

8. **Review** — both users rate each other (1–5 stars)

9. **Check Badges** — after 3 sessions, Verified Mentor badges auto-appear

10. **Leaderboard** — users with most sessions appear ranked at top

---

## COMMON ERRORS & FIXES

### "MongoDB connection error"
- Make sure MongoDB is running: `mongod` in a separate terminal
- Or check your Atlas connection string in `.env`

### "Port 5000 already in use"
```bash
# Find and kill the process
npx kill-port 5000
```

### "Cannot find module"
```bash
# Make sure you ran npm install in the right folder
cd backend && npm install
cd ../frontend && npm install
```

### Frontend shows blank page
- Check browser console (F12) for errors
- Make sure backend is running on port 5000
- Check that `.env` has correct `MONGODB_URI`

### Socket.IO not connecting
- Ensure `CLIENT_URL=http://localhost:3000` in backend `.env`
- Socket connects automatically when user logs in

---

## BUILD FOR PRODUCTION

```bash
# Build the React frontend
cd frontend
npm run build

# The build/ folder contains static files
# Serve them with the backend or a CDN
```

---

## TECH STACK SUMMARY

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Styling | Custom CSS with CSS Variables |
| HTTP Client | Axios |
| Real-time | Socket.IO (WebSocket) |
| Notifications | React Hot Toast |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| Password | bcryptjs (12 salt rounds) |

---

*SkillSwap — DevFusion 3.0 | Problem Statement #26ENSS3*
