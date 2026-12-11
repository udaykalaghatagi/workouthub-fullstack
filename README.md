# Workout Hub – Smart Fitness and Workout Management Platform

A full-stack MERN fitness management application built with **React (Vite)**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB Atlas**. Workout Hub lets users manage workout plans, track live sessions, review workout history, log body progress and personal records, participate in challenges, and manage a fitness profile.

---

## Main Features

- **Modern Landing Page:** Responsive gym-themed homepage with hero section, popular workouts, fitness programs, about section, and contact form.
- **JWT Authentication & Security:** Real MongoDB registration and login using `bcryptjs` password hashing, `express-validator` input validation, JWT middleware, and strict per-user resource ownership checks.
- **User Dashboard:** Shows the user's fitness goal, completed session totals, latest recorded weight, weekly activity and recent workout information.
- **Exercise Library:** Searchable exercises across **Chest, Back, Shoulders, Biceps, Triceps, Legs, and Abs**, with descriptions, instructions, recommended sets/reps, equipment, images, and demonstration links.
- **Workout Planner:** Create, schedule, edit, and delete plans. Add library or custom exercises, configure sets/reps and target weights, then start a tracked workout.
- **Live Workout Tracking:** Record completed sets, actual reps and weights; add sets; pause/resume; use a rest timer; and recover an unfinished session after refreshing.
- **Workout History:** Review completed session duration and per-exercise set details, with date filtering.
- **Progress Tracker:** Record weight and chest, waist, hips, arms, and thigh measurements with weekly and monthly charts.
- **Personal Records:** Save dated attempts for Bench Press, Squat, Deadlift, Shoulder Press, and Bicep Curl; compare latest attempts and best weights.
- **Fitness Challenges & Leaderboard:** Join and leave daily/weekly challenges, record a completion for each challenge period, earn badges and points, and view the leaderboard.
- **User Profile Management:** Update full name, fitness goal, height, weight, experience level, and profile picture (URL or image upload).

---

## Technology Stack

**Frontend (`frontend/`):**
- React.js (Vite, JavaScript)
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React
- Chart.js & react-chartjs-2

**Backend (`backend/`):**
- Node.js & Express.js
- MongoDB Atlas & Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- `bcryptjs`
- `express-validator`
- `cors` & `dotenv`

---

## Screenshots

> Add screenshots of your running app here after deploying or testing locally:
> - Landing Page (`Home.jsx`)
> - User Dashboard (`Dashboard.jsx`)
> - Exercise Library (`Exercises.jsx`)
> - Workout Planner (`WorkoutPlanner.jsx`)
> - Live Workout (`WorkoutSession.jsx`)
> - Workout History (`WorkoutHistory.jsx`)
> - Progress Tracker (`Progress.jsx`)
> - Challenges & Leaderboard (`Challenges.jsx`)

---

## Project Structure

```text
workout-hub/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Footer.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── Challenges.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Exercises.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Progress.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── WorkoutHistory.jsx
│   │   │   ├── WorkoutPlanner.jsx
│   │   │   └── WorkoutSession.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── challengeController.js
│   │   ├── exerciseController.js
│   │   ├── personalRecordController.js
│   │   ├── progressController.js
│   │   ├── userController.js
│   │   ├── workoutController.js
│   │   └── workoutSessionController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Challenge.js
│   │   ├── ChallengeParticipation.js
│   │   ├── Exercise.js
│   │   ├── PersonalRecord.js
│   │   ├── Progress.js
│   │   ├── User.js
│   │   ├── Workout.js
│   │   └── WorkoutSession.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── challengeRoutes.js
│   │   ├── exerciseRoutes.js
│   │   ├── personalRecordRoutes.js
│   │   ├── progressRoutes.js
│   │   ├── userRoutes.js
│   │   ├── workoutRoutes.js
│   │   └── workoutSessionRoutes.js
│   ├── seed/
│   │   └── seedExercises.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── validateRequest.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Database & Environment Setup

### 1. MongoDB Atlas Setup
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user with read/write permissions.
3. Under **Network Access**, allow your local IP (or `0.0.0.0/0` for cloud deployments like Render).
4. Copy your connection string (`mongodb+srv://...`).

### 2. Backend Setup (`backend/`)
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database_name>?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

Choose the database in the URI path. For example, use `/test` if you intend to use the
existing `test` database. Seed the Exercise Library and Daily/Weekly Challenges into
that selected database:
```bash
npm run seed
```

The seed command upserts the sample exercises and challenges; do not run it against a
production database unless those changes are intended. Never commit `.env` files or put
real database credentials or JWT secrets in `.env.example`.

### 3. Frontend Setup (`frontend/`)
```bash
cd frontend
npm install
cp .env.example .env
```
Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## How to Run Locally

Open two terminals:

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

- Frontend runs at `http://localhost:5173`
- Backend API runs at `http://localhost:5000`
- Health Check endpoint: `GET http://localhost:5000/api/health`

---

## Deployment Instructions

### Backend Deployment (Render)
1. Push your repository to GitHub (confirm `.env` is ignored by `.gitignore`).
2. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repo.
3. Set **Root Directory** to `backend`.
4. Set **Build Command** to `npm install`.
5. Set **Start Command** to `npm start`.
6. Add Environment Variables in Render:
   - `NODE_ENV=production`
   - `MONGO_URI=<your MongoDB Atlas URI>`
   - `JWT_SECRET=<strong random secret>`
   - `JWT_EXPIRE=7d`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
7. Run `npm run seed` against the intended database only when you want to add/update sample exercises and challenges.

### Frontend Deployment (Vercel)
1. Import the same GitHub repository in [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. **Framework Preset:** Vite (`npm run build`, output directory `dist`).
4. Add Environment Variable in Vercel:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
5. Deploy! `frontend/vercel.json` automatically handles React Router client-side routing.

Do not commit either `.env` file or deploy until placeholder secrets have been replaced,
the production database URI and allowed CORS origin have been verified, and hosting
environment variables have been configured. This repository is prepared for deployment
but is not deployed by these instructions.
