require('dotenv').config();
const mongoose = require('mongoose');
const Movie = require('./models/Movie');

const seedMovies = [
  {
    title: "The Shawshank Redemption",
    mood: "inspiring",
    genre: "Drama",
    poster: "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    description: "Framed in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at the Shawshank prison."
  },
  {
    title: "Inception",
    mood: "mind-bending",
    genre: "Sci-Fi",
    poster: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    description: "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life."
  },
  {
    title: "The Dark Knight",
    mood: "dark",
    genre: "Action",
    poster: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    description: "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets."
  },
  {
    title: "Spirited Away",
    mood: "magical",
    genre: "Animation",
    poster: "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkHmI5vu3.jpg",
    description: "A young girl, Chihiro, becomes trapped in a strange new world of spirits. When her parents undergo a mysterious transformation, she must call upon the courage she never knew she had to free her family."
  }
];

mongoose.connect(process.env.MONGO_URI)
.then(async () => {
  console.log('✅ Connected to MongoDB Atlas for seeding');
  
  await Movie.deleteMany({});
  console.log('🗑️ Cleared existing movies');
  
  await Movie.insertMany(seedMovies);
  console.log('🌱 Seeded new movies successfully');
  
  mongoose.connection.close();
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});
