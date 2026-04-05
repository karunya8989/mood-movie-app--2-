import React, { useMemo, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088FE', '#00C49F', '#FFBB28'];

function calculateTasteProfile(users, dna) {
  let genres = [];

  if (users && users.length > 0) {
    genres = users.map(u => u.genre).filter(Boolean);
  } else if (dna && dna.genre) {
    genres = [dna.genre];
  }

  const freq = {};
  genres.forEach(g => freq[g] = (freq[g] || 0) + 1);

  return Object.keys(freq).map(key => ({
    name: key,
    value: freq[key]
  }));
}

function generateExplanation(dna, movie, type, users) {
  if (type === 'party') {
     return "Matches both users' preferences and diverse genres.";
  }
  if (type === 'match') {
     return "You both gave this a major thumbs up! It's a perfect mutual match.";
  }
  if (!dna || !dna.genre) {
     return "Recommended based on popular trends.";
  }
  return `Because you prefer ${dna.genre} movies with a ${dna.mood} mood in ${dna.language}, this movie fits your taste.`;
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

const Insights = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  const { movies = [], dna, users, type } = location.state || {};

  useEffect(() => {
     // Bonus: Loading spinner before results
     const timer = setTimeout(() => setLoading(false), 800);
     return () => clearTimeout(timer);
  }, []);

  const chartData = useMemo(() => {
     const data = calculateTasteProfile(users, dna);
     if (data.length === 0) return [{ name: "Trending", value: 1 }];
     return data;
  }, [users, dna]);

  const getStaticMovies = () => [
      { id: "fake1", title: "Inception", poster_path: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg", vote_average: 8.8 },
      { id: "fake2", title: "Interstellar", poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", vote_average: 8.6 },
      { id: "fake3", title: "The Dark Knight", poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg", vote_average: 9.0 }
  ];

  const processedMovies = useMemo(() => {
     let raw = movies && movies.length > 0 ? movies : getStaticMovies();
     raw = shuffle(raw);
     return raw.map(m => ({
        ...m,
        // attach explanation to each movie
        explanation: m.explanation || generateExplanation(dna, m, type, users)
     }));
  }, [movies, dna, type, users]);

  if (loading) {
     return (
       <div style={{ padding: "60px 5%", minHeight: "80vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ textAlign: "center" }}>
             <div className="pulse-glow" style={{ width: "50px", height: "50px", borderRadius: "50%", background: "#8b5cf6", margin: "0 auto 20px auto" }}></div>
             <h2 style={{ color: "#ffffff", opacity: 0.8 }}>Generating Insights...</h2>
          </div>
       </div>
     );
  }

  return (
    <div style={{ padding: "60px 5%", minHeight: "80vh", animation: "fadeIn 0.8s ease-in-out" }}>
      <style>
        {`@keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }`}
      </style>
      
      <h1 style={{ textAlign: "center", marginBottom: "10px", color: "#ffffff", fontSize: "3rem" }}>
        Your Movie Insights
      </h1>
      <p style={{ textAlign: "center", color: "var(--text-secondary)", marginBottom: "40px" }}>
        Analyzing your taste profile and bringing you the perfect matches.
      </p>

      {/* Taste Profile PieChart */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "60px" }}>
          <div style={{ padding: "30px", background: "var(--glass-bg)", borderRadius: "20px", border: "1px solid var(--glass-border)", width: "100%", maxWidth: "500px" }}>
             <h3 style={{ color: "var(--text-primary)", textAlign: "center", marginBottom: "20px" }}>Taste Profile Overview</h3>
             <div style={{ height: "300px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={60}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                      stroke="rgba(255,255,255,0.05)"
                      isAnimationActive={true}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid var(--accent-color)', borderRadius: '8px', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
             </div>
          </div>
      </div>

      {/* Movie Results */}
      <h2 style={{ color: "#fff", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "15px", marginBottom: "30px", fontSize: "1.8rem" }}>
         Your Recommendations
      </h2>
      
      <div className="movie-grid">
        {processedMovies.map(movie => (
           <MovieCard key={movie.id} movie={movie} showExplanation={true} />
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: "50px" }}>
         <button className="secondary-btn" onClick={() => navigate("/")}>
            Back to Home
         </button>
      </div>
    </div>
  );
};

export default Insights;
