# Mood Movie App - Backend MVC Refactor

The backend has been completely refactored from a monolithic `server.js` into a robust, production-ready MVC architecture. It is fully ready for academic evaluation.

## 1. Folder Structure
```text
backend/
├── controllers/
│   ├── authController.js
│   ├── movieController.js
│   ├── ratingController.js
│   └── wishlistController.js
├── middlewares/
│   └── auth.js
├── models/
│   ├── Movie.js
│   ├── Rating.js
│   ├── User.js
│   └── Wishlist.js
├── routes/
│   ├── authRoutes.js
│   ├── movieRoutes.js
│   ├── ratingRoutes.js
│   └── wishlistRoutes.js
├── seed.js             <-- Script to seed MongoDB with movie test data
├── server.js           <-- Main application entry point
├── package.json
└── .env
```

## 2. Instructions to Run

1. Open your terminal in the `backend/` directory.
2. Install dependencies (if you haven't already):
   ```bash
   npm install
   ```
3. Ensure your `.env` file contains your `MONGO_URI` and `JWT_SECRET`.
4. Run the seed script to populate the database with sample movies:
   ```bash
   node seed.js
   ```
5. Start the Express server:
   ```bash
   node server.js
   ```

## 3. Sample Test Data (JSON)

Here is a sample User payload for registration:
```json
{
  "username": "testuser",
  "password": "password123"
}
```

Here is a sample Movie payload (seeded by `seed.js`):
```json
{
  "title": "Inception",
  "mood": "mind-bending",
  "genre": "Sci-Fi",
  "rating": 0,
  "poster": "https://image.tmdb.org/t/p/w500/...",
  "description": "Cobb, a skilled thief..."
}
```

## 4. Postman Test Examples

### A. Authentication
- **Signup**
  - `POST http://localhost:5000/api/signup`
  - Body (raw JSON): `{"username": "testuser", "password": "password123"}`
  
- **Login**
  - `POST http://localhost:5000/api/login`
  - Body (raw JSON): `{"username": "testuser", "password": "password123"}`
  - *Note: Copy the returned `token` from the response to use in the protected routes below.*

### B. Movies
- **Get All Movies**
  - `GET http://localhost:5000/api/movies`
- **Get Movie By Mood**
  - `GET http://localhost:5000/api/movies/mood/inspiring`
- **Get Movie By ID**
  - `GET http://localhost:5000/api/movies/<copied-movie-id-from-GET-movies>`

### C. Protected Routes (Requires Token)
*In Postman, go to the **Headers** tab, and add:*
`Authorization: Bearer <your-jwt-token-here>`

- **Add to Wishlist**
  - `POST http://localhost:5000/api/wishlist/add`
  - Body (raw JSON): `{"movieId": "<copied-movie-id>"}`

- **Get User Wishlist**
  - `GET http://localhost:5000/api/wishlist/<copied-user-id-from-login>`

- **Remove from Wishlist**
  - `DELETE http://localhost:5000/api/wishlist/remove`
  - Body (raw JSON): `{"movieId": "<copied-movie-id>"}`

- **Submit a Rating**
  - `POST http://localhost:5000/api/rate`
  - Body (raw JSON): `{"movieId": "<copied-movie-id>", "rating": 5}`

### D. Get Ratings
- **Get Ratings for a Movie**
  - `GET http://localhost:5000/api/ratings/<copied-movie-id>` *(Does not require token)*
