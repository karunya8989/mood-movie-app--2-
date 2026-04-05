import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088FE', '#00C49F', '#FFBB28'];

function calculateTasteProfile(genres) {
  const freq = {};
  const validGenres = genres.filter(Boolean);
  
  if (validGenres.length === 0) return [];

  validGenres.forEach(g => freq[g] = (freq[g] || 0) + 1);

  const total = validGenres.length;
  const percentages = [];
  
  for (let key in freq) {
    percentages.push({ name: key, value: Math.round((freq[key] / total) * 100) });
  }

  // Sort descending
  percentages.sort((a, b) => b.value - a.value);

  return percentages;
}

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { movies = [], type, dna, users } = location.state || {};

  const chartData = useMemo(() => {
     let genres = [];
     if (type === 'party' && users) {
        genres = users.map(u => u.genre);
     } else if (type === 'dna' && dna?.genre) {
        genres = [dna.genre];
     }
     if (genres.length === 0) genres = ['Trending'];
     return calculateTasteProfile(genres);
  }, [type, dna, users]);

  const generateExplanation = (movie) => {
     if (type === 'party' && users) {
        const uniqueGenres = [...new Set(users.map(u => u.genre).filter(Boolean))];
        if (uniqueGenres.length > 1) {
           return "Matches both users' preferences across multiple genres.";
        }
        return "Partially matches your group's selected mood and genre.";
     }
     
     if (type === 'dna' && dna) {
         // Some fallback if things are missing
         const g = dna.genre || "popular";
         const m = dna.mood || "engaging";
         const l = dna.language || "various";
         return `Because you prefer ${g} movies with a ${m} mood in ${l}, this movie matches your taste.`;
     }

     return "Highly recommended based on your recent activity and popular trends.";
  };

  const moviesWithExplanations = useMemo(() => {
     // Optional shuffle logic
     const shuffled = [...movies].sort(() => Math.random() - 0.5);
     return shuffled.map(m => ({
        ...m,
        explanation: generateExplanation(m)
     }));
  }, [movies, type, dna, users]);

  return (
    <div style={{ padding: "60px 5%", minHeight: "80vh" }}>
      <h1 style={{ textAlign: "center", marginBottom: "10px", color: "#ffffff", fontSize: "3rem" }}>
        Your Results
      </h1>
      <p style={{ textAlign: "center", color: "var(--text-secondary)", marginBottom: "40px" }}>
        Based on your refined analysis
      </p>

      {/* Taste Profile Graph */}
      {chartData.length > 0 && (
          <div style={{ height: "260px", width: "100%", maxWidth: "600px", margin: "0 auto 60px auto", background: "var(--glass-bg)", padding: "20px", borderRadius: "20px", border: "1px solid var(--glass-border)" }}>
             <h3 style={{color: "var(--text-primary)", textAlign: "center", marginBottom: "30px", fontSize: "1.2rem"}}>
                Your Taste Profile
             </h3>
             <ResponsiveContainer width="100%" height="80%">
               <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 20, bottom: 0 }}>
                 <XAxis type="number" unit="%" stroke="var(--text-secondary)" hide />
                 <YAxis dataKey="name" type="category" stroke="var(--text-primary)" axisLine={false} tickLine={false} width={80} />
                 <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#111', border: '1px solid var(--accent-color)', borderRadius: '8px', color: '#fff' }} formatter={(value) => [`${value}%`, 'Match']} />
                 <Bar dataKey="value" radius={[0, 4, 4, 0]} animationDuration={1500} barSize={20}>
                   {chartData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                   ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
          </div>
      )}

      <div className="movie-grid">
        {moviesWithExplanations.length > 0 ? (
          moviesWithExplanations.map(movie => <MovieCard key={movie.id} movie={movie} showExplanation={true} />)
        ) : (
          <div style={{ textAlign: "center", gridColumn: "1 / -1", padding: "40px" }}>
            <h3 style={{ color: "var(--text-primary)" }}>No matches found!</h3>
            <p style={{ color: "var(--text-secondary)", marginTop: "10px" }}>Try tweaking your DNA filters.</p>
          </div>
        )}
      </div>
      
      <div style={{ textAlign: "center", marginTop: "40px" }}>
         <button className="secondary-btn" onClick={() => navigate(type === 'party' ? "/watch-party" : "/movie-dna")}>
            Retake Questionnaire
         </button>
      </div>
    </div>
  );
};

export default Results;
