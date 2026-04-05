# 📡 CineMatch - Deployment & Technical Overview

This document outlines the technical design, backend algorithms, and deployment strategy for **CineMatch: Mood-Based Movie App**.

## 🧠 Smart AI Engine Explained

The app uses a Heuristic Natural Language Processing (NLP) system paired with a multi-variable scoring equation to determine the best movie suggestions from plain English input.

### 1. NLP Mood Extraction (backend/services/moodAnalyzer.js)
The system normalizes raw text input and leverages dense keyword arrays corresponding to five emotional spectra: `happy`, `sad`, `romantic`, `action`, `thriller`.
Iterative scoring determines the dominant detected sentiment and translates it into TMDB-compliant Genre IDs.

### 2. Scoring Algorithm (backend/services/recommendationService.js)
The Recommendation Controller fetches up to 20 viable candidates per mapped genre and scores each objectively out of 100 based on the formula:
`Score = (MoodMatchFactor * 0.5) + (VoteAverageScaler * 0.3) + (PopularityNormalizer * 0.2)`
This outputs an explainability badge (e.g., `✨ 85% Match - Perfect Genre + High Rating`) sent directly to the client. 

## 🔒 Security Best Practices Implemented
1. **API Key Abstraction:** The `TMDB_API_KEY` was completely removed from the React client. All external API fetching is performed from node via `backend/controllers/tmdbController.js`.
2. **Stateless Auth:** Secure stateless sessions using `jsonwebtoken`. Token parsing occurs in `authMiddleware.js`.
3. **Database Constraints:** Using Mongoose Schemas to strictly enforce Data Types and default values. Unique indexes prevent duplicate usernames.
4. **Caching Layer:** `backend/services/tmdbService.js` incorporates a Map-based ephemeral cache (15-min TTL) to significantly lower latency and rate-limiting from The Movie DataBase API.

---

## 🚀 Running the Project Locally

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas Account (or Local MongoDB Server)
- Vercel CLI (Optional)
- Git

### 1. Backend Setup
Create an `.env` file in `/backend` referencing `server.js`:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
PORT=5000
TMDB_API_KEY=your_tmdb_api_key
```

Install backend dependencies and run:
```bash
cd backend
npm install
npm run dev
```

### 2. Frontend Setup
The frontend no longer requires API keys locally as it directs all requests to the backend server `http://localhost:5000/api`.
```bash
cd ..
npm install
npm start
```
*Frontend runs on `http://localhost:3000` or `3001`*

---

## 🌍 Cloud Deployment Guide

### A. Deploying the Backend (Render or Railway)
1. Push the repository to GitHub.
2. Sign up on [Render.com](https://render.com) or [Railway.app](https://railway.app).
3. Create a **Web Service**, connect your GitHub respository, and set the root directory to `/backend`.
4. Build command: `npm install`
5. Start command: `node server.js`
6. Important: Populate the **Environment Variables** (MONGO_URI, JWT_SECRET, TMDB_API_KEY).
7. Deploy. Save the generated backend URL (e.g., `https://cinematch-api.onrender.com`).

### B. Deploying the Frontend (Vercel)
1. Point your `src/apiBase.js` or `.env` variable for your `REACT_APP_API_URL` to the live backend URL configured in step A.
2. Go to [Vercel.com](https://vercel.com) and create a **New Project**.
3. Import your GitHub repository.
4. Framework Preset: **Create React App**.
5. Build Command: `npm run build`
6. Output Directory: `build`
7. Click **Deploy**. Vercel will automatically configure routing for SPA apps.

### C. MongoDB Atlas (Database Live)
1. Ensure your MongoDB cluster under **Network Access** allows incoming connections from `0.0.0.0/0` safely to accommodate dynamic cloud IP addresses from Render and Vercel.
2. Monitor database interactions using the **Admin Dashboard** in CineMatch (planned dashboard analytics using `backend/controllers/adminController.js`).

## ✨ Academic Checklist
✅ Monolithic API Routes migrated to MVC controllers.
✅ Fully functional Authentication flow.
✅ Algorithmic NLP implementation.
✅ Responsive Modern UI (Flex/Grid) & Glassmorphism.
✅ Role Based Access Control system mapped out on the Backend Models.
✅ Complete decoupling of Frontend API Secrets.
