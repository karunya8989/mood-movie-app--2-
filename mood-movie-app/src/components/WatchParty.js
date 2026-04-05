import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../apiBase";

const OPTIONS = {
  genres: ["Action", "Comedy", "Drama", "Sci-Fi", "Romance", "Thriller", "Horror"],
  moods: ["happy", "intense", "chill", "emotional", "scary", "exciting"],
  languages: ["English", "Spanish", "French", "Korean", "Hindi", "Japanese"]
};

function getPriority(values) {
  const valid = values.filter(Boolean);
  if (!valid.length) return "";
  const freq = {};
  valid.forEach(v => freq[v] = (freq[v] || 0) + 1);
  return Object.keys(freq).reduce((a, b) => freq[a] > freq[b] ? a : b);
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

const WatchParty = () => {
  const navigate = useNavigate();

  const [persons, setPersons] = useState([
    { id: 1, name: "Person 1", genre: "", mood: "", language: "" },
    { id: 2, name: "Person 2", genre: "", mood: "", language: "" }
  ]);
  
  const [loading, setLoading] = useState(false);

  const handleAddPerson = () => {
    if (persons.length >= 6) return;
    setPersons([
      ...persons,
      { id: Date.now(), name: `Person ${persons.length + 1}`, genre: "", mood: "", language: "" }
    ]);
  };

  const handleRemovePerson = (id) => {
    if (persons.length <= 2) return;
    setPersons(persons.filter(p => p.id !== id));
  };

  const handleChange = (id, field, value) => {
    setPersons(persons.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const getStaticMovies = () => [
    { id: "fake1", title: "Inception", poster_path: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg", vote_average: 8.8 },
    { id: "fake2", title: "Interstellar", poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", vote_average: 8.6 },
    { id: "fake3", title: "The Dark Knight", poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg", vote_average: 9.0 },
    { id: "fake4", title: "Avengers: Endgame", poster_path: "/or06FN3Dka5tukK1e9sl16pB3iy.jpg", vote_average: 8.3 },
    { id: "fake5", title: "Pulp Fiction", poster_path: "/d5iIlFn5s0ImszYzBPbOYKQmG_1.jpg", vote_average: 8.9 },
    { id: "fake6", title: "Spirited Away", poster_path: "/39wmItIWsg5sZMyRU84Wq1f15.jpg", vote_average: 8.5 }
  ];

  const fetchMoviesAPI = async (dna) => {
    try {
       const res = await fetch(apiUrl("/api/recommend/dna"), {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(dna)
       });
       if (!res.ok) throw new Error("API Fails");
       const data = await res.json();
       return data.movies || [];
    } catch {
       return [];
    }
  };

  const fetchTrending = async () => {
    try {
      const res = await fetch(apiUrl("/api/tmdb/trending"));
      if (!res.ok) throw new Error("API Fails");
      const data = await res.json();
      return data.results || data || [];
    } catch {
       return [];
    }
  };

  const handleFindPicks = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // 1. Build Merged Preferences
      const genres = persons.map(u => u.genre).filter(Boolean);
      const moods = persons.map(u => u.mood).filter(Boolean);
      const languages = persons.map(u => u.language).filter(Boolean);

      const mergedPreferences = {
        uniqueGenres: [...new Set(genres)],
        mood: getPriority(moods),
        language: getPriority(languages)
      };

      console.log("Users:", persons);
      console.log("Merged:", mergedPreferences);

      let finalMovies = [];
      const genresToIterate = mergedPreferences.uniqueGenres.length > 0 
          ? mergedPreferences.uniqueGenres 
          : [""];

      // 2. Fetch for Multi-taste Handling
      for (const currentGenre of genresToIterate) {
         let movies = await fetchMoviesAPI({
            genre: currentGenre,
            mood: mergedPreferences.mood,
            language: mergedPreferences.language
         });

         // Retry with only genre + language
         if (movies.length === 0) {
             movies = await fetchMoviesAPI({
                genre: currentGenre,
                mood: "",
                language: mergedPreferences.language
             });
         }

         finalMovies = [...finalMovies, ...movies];
      }

      // If still empty -> return trending movies
      if (finalMovies.length === 0) {
         finalMovies = await fetchTrending();
      }
      
      // If still empty or API completely died -> return static movie list
      if (finalMovies.length === 0) {
         finalMovies = getStaticMovies();
      }

      // Deduplicate
      const uniqueMovies = new Map();
      finalMovies.forEach(m => uniqueMovies.set(m.id, m));
      finalMovies = Array.from(uniqueMovies.values());

      finalMovies = shuffle(finalMovies);

      console.log("Results:", finalMovies.length);

      // Smooth UX Delay
      await new Promise(r => setTimeout(r, 1000));

      navigate("/insights", { state: { movies: finalMovies, users: persons, type: 'party' } });

    } catch (err) {
       console.log("Critical Error fallback", err);
       const staticRecs = shuffle(getStaticMovies());
       await new Promise(r => setTimeout(r, 1000));
       navigate("/insights", { state: { movies: staticRecs, users: persons, type: 'party' } });
    } finally {
       setLoading(false);
    }
  };

  if (loading) {
     return (
       <div style={{ padding: "60px 5%", minHeight: "80vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div style={{ textAlign: "center" }}>
             <div className="pulse-glow" style={{ width: "60px", height: "60px", borderRadius: "50%", background: "#6366f1", margin: "0 auto 20px auto" }}></div>
             <h2 style={{ color: "#ffffff" }}>Calculating Group Algorithms...</h2>
          </div>
       </div>
     );
  }

  return (
    <div style={{ display: "flex", justifyContent: "center", minHeight: "80vh", padding: "60px 20px" }}>
      <div style={{ maxWidth: "800px", width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <h1 style={{ color: "#ffffff", fontSize: "3rem", margin: 0 }}>
               Watch Party
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "1.2rem", marginTop: "10px" }}>
               Combine everyone's taste to find the perfect movie night pick.
            </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
            {persons.map((person, index) => (
                <div key={person.id} className="stat-box" style={{ textAlign: "left", position: "relative" }}>
                    {persons.length > 2 && (
                         <button 
                            onClick={() => handleRemovePerson(person.id)}
                            style={{ position: "absolute", top: "15px", right: "15px", background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", border: "none", borderRadius: "50%", width: "30px", height: "30px", cursor: "pointer", fontWeight: "bold" }}>
                             ✕
                         </button>
                    )}
                    
                    <h3 style={{ color: "var(--text-primary)", marginBottom: "20px" }}>{person.name}</h3>
                    
                    <div style={{ marginBottom: "15px" }}>
                        <label style={{ display: "block", color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "5px" }}>Genre</label>
                        <select 
                            value={person.genre} 
                            onChange={(e) => handleChange(person.id, "genre", e.target.value)}
                            style={{ width: "100%", padding: "12px", borderRadius: "10px", background: "rgba(0,0,0,0.2)", border: "1px solid var(--glass-border)", color: "var(--text-primary)", outline: "none", fontFamily: "var(--font-family)" }}
                        >
                            <option value="" style={{ color: "black" }}>Select Genre</option>
                            {OPTIONS.genres.map(g => <option key={g} value={g} style={{ color: "black" }}>{g}</option>)}
                        </select>
                    </div>

                    <div style={{ marginBottom: "15px" }}>
                        <label style={{ display: "block", color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "5px" }}>Mood</label>
                        <select 
                            value={person.mood} 
                            onChange={(e) => handleChange(person.id, "mood", e.target.value)}
                            style={{ width: "100%", padding: "12px", borderRadius: "10px", background: "rgba(0,0,0,0.2)", border: "1px solid var(--glass-border)", color: "var(--text-primary)", outline: "none", fontFamily: "var(--font-family)" }}
                        >
                            <option value="" style={{ color: "black" }}>Select Mood</option>
                            {OPTIONS.moods.map(m => <option key={m} value={m} style={{ color: "black" }}>{m}</option>)}
                        </select>
                    </div>

                    <div style={{ marginBottom: "10px" }}>
                        <label style={{ display: "block", color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "5px" }}>Language</label>
                        <select 
                            value={person.language} 
                            onChange={(e) => handleChange(person.id, "language", e.target.value)}
                            style={{ width: "100%", padding: "12px", borderRadius: "10px", background: "rgba(0,0,0,0.2)", border: "1px solid var(--glass-border)", color: "var(--text-primary)", outline: "none", fontFamily: "var(--font-family)" }}
                        >
                            <option value="" style={{ color: "black" }}>Select Language</option>
                            {OPTIONS.languages.map(l => <option key={l} value={l} style={{ color: "black" }}>{l}</option>)}
                        </select>
                    </div>
                </div>
            ))}
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginTop: "40px" }}>
             {persons.length < 6 && (
                 <button className="secondary-btn" onClick={handleAddPerson} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span>+</span> Add Person
                 </button>
             )}
             
             <button 
                 className="primary-btn" 
                 onClick={handleFindPicks} 
                 style={{ background: "linear-gradient(135deg, #3b82f6, #0ea5e9)", minWidth: "200px" }}
             >
                Find Group Picks
             </button>
        </div>
      </div>
    </div>
  );
};

export default WatchParty;
