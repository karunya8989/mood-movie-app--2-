# CineMatch - Advanced Mood-Based Movie Recommendation System

CineMatch is a full-stack, production-grade web application built on the MERN stack. It features a smart NLP-powered recommendation engine, secure JWT authentication, rich UI/UX with glassmorphism, and a highly scalable MVC backend architecture.

## 🌟 Key Features
- **Smart NLP Mood Detection:** Tell the app how you feel ("I had a rough day and want to laugh") and our custom heuristic NLP engine will analyze your text, assign an AI confidence score, and serve perfect movie recommendations.
- **Explainable AI:** Recommendations come with breakdown badges (e.g., `✨ 85% Match` and `Recommended for You`) showing *why* the movie was chosen.
- **Secure Authentication:** JWT-based stateless login and registration with Bcrypt password hashing.
- **Role-Based Access Control (RBAC):** `admin` and `user` roles enforced via middleware.
- **Enterprise-Grade Backend Cache:** In-memory caching for all TMDB API fetches to eliminate redundant network calls, prevent rate limiting, and secure the API key backend-side.
- **Live Autocomplete Search:** Debounced, highly-responsive search bar dropping down instant visual results right from the Navigation bar.
- **Cinematic Trailers:** Integrated YouTube player modals for movie trailers directly on the movie cards without redirecting away from the app.
- **My Wishlist:** Persistent cloud-synced wishlisting.
- **Dynamic Theming:** Seamless Dark/Light mode toggle transitioning across the entire application interface.
- **Responsive Glassmorphism UI:** Modern, slick design language using CSS variables, blurred backdrop filters, and subtle interactive pulse animations.

## 🛠 Tech Stack
- **Frontend:** React 18, React Router DOM, Raw CSS (variables + modern nested flex/grid layouts)
- **Backend:** Node.js, Express 5.x
- **Database:** MongoDB Array-based document structure using Mongoose ODM
- **External APIs:** The Movie Database (TMDB) API for rich cinematic metadata, YouTube Iframe API.

## 🚀 Getting Started
Check out `DEPLOYMENT.md` for a comprehensive guide on running this project locally and deploying it to the cloud.

## 🎯 Architecture (MVC)
The backend was strictly refactored into a Model-View-Controller architecture:
- `/routes`: Handles URL endpoints and maps to specific controller functions.
- `/controllers`: Responsible for req/res lifecycle and business logic orchestration.
- `/services`: Houses complex domains such as the TMDB API fetching, Caching Layer, and the NLP Mood Analyzer.
- `/middlewares`: JWT validation and Admin Role gating.
- `/models`: Mongoose DB Schemas.

## 👨‍💻 Developer / Author
Built as an Academic-Level Capstone Project demonstrating advanced full-stack proficiency, optimization, and AI principles.
