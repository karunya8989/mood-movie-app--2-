import React, { useState, useEffect, useCallback } from "react";
import { fetchTmdbViaBackendOrDirect } from "../tmdbClient";
import MovieCard from "./MovieCard";

const MatchWatch = () => {
  const [movies, setMovies] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [p1Vote, setP1Vote] = useState(null); // 'like' | 'reject' | null
  const [p2Vote, setP2Vote] = useState(null); // 'like' | 'reject' | null
  
  const [user1Likes, setUser1Likes] = useState([]);
  const [user2Likes, setUser2Likes] = useState([]);

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [finished, setFinished] = useState(false);

  const loadMovies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setFinished(false);
      setCurrentIndex(0);
      setUser1Likes([]);
      setUser2Likes([]);
      setP1Vote(null);
      setP2Vote(null);

      // We can grab a random popular page to spice it up sometimes, or stick to page 1
      const page = Math.floor(Math.random() * 5) + 1;
      const data = await fetchTmdbViaBackendOrDirect(`/api/tmdb/popular?page=${page}`, `/movie/popular?language=en-US&page=${page}`);
      
      if (data && data.results) {
         setMovies(data.results.slice(0, 15)); // 15 movies for a quick interactive session
      } else {
         throw new Error("Invalid response");
      }
    } catch (e) {
      setError("Failed to load movies for Match & Watch");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  // Global keydown handler
  useEffect(() => {
    if (finished || isTransitioning || movies.length === 0 || currentIndex >= movies.length) return;

    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      
      // Player 1
      if (!p1Vote) {
         if (key === 'a') setP1Vote('reject');
         if (key === 'd') setP1Vote('like');
      }

      // Player 2
      if (!p2Vote) {
         if (key === 'arrowleft') setP2Vote('reject');
         if (key === 'arrowright') setP2Vote('like');
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [finished, isTransitioning, movies.length, currentIndex, p1Vote, p2Vote]);

  // Evaluate votes once both are in
  useEffect(() => {
     if (p1Vote && p2Vote && !isTransitioning) {
         const processVotes = async () => {
            setIsTransitioning(true);
            const currentObj = movies[currentIndex];
            
            const newU1 = p1Vote === 'like' ? [...user1Likes, currentObj] : user1Likes;
            const newU2 = p2Vote === 'like' ? [...user2Likes, currentObj] : user2Likes;
            
            setUser1Likes(newU1);
            setUser2Likes(newU2);

            // Add slight delay so users see both readys
            await new Promise(r => setTimeout(r, 400));

            if (currentIndex + 1 >= movies.length) {
               const matches = newU1.filter(u1 => newU2.some(u2 => u2.id === u1.id));
               navigate('/insights', { state: { movies: matches, type: 'match' } });
            } else {
               setCurrentIndex(currentIndex + 1);
               setP1Vote(null);
               setP2Vote(null);
               setIsTransitioning(false);
            }
         };

         processVotes();
     }
  }, [p1Vote, p2Vote, isTransitioning, currentIndex, movies, user1Likes, user2Likes, navigate]);

  if (loading) {
     return (
       <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" }}>
          <div className="pulse-glow" style={{ width: "60px", height: "60px", borderRadius: "50%", background: "var(--accent-color)" }}></div>
       </div>
     );
  }

  if (error) {
     return <div style={{ color: "#ef4444", textAlign: "center", padding: "40px" }}>{error}</div>;
  }

  if (finished) {
      // Find intersection
      const matches = user1Likes.filter(u1 => user2Likes.some(u2 => u2.id === u1.id));

      if (matches.length === 0) {
         return (
             <div style={{ textAlign: "center", padding: "80px 20px", minHeight: "80vh" }}>
                <h1 style={{ color: "var(--text-primary)", fontSize: "3rem", marginBottom: "20px" }}>No match... try again? 💔</h1>
                <p style={{ color: "var(--text-secondary)", fontSize: "1.2rem", marginBottom: "40px" }}>
                   You both liked totally different things! Ready for round 2?
                </p>
                <button className="primary-btn" onClick={loadMovies}>Restart Match & Watch</button>
             </div>
         );
      }

      const topMatch = matches[0];
      const otherMatches = matches.slice(1);

      return (
         <div style={{ padding: "60px 5%", minHeight: "80vh", textAlign: "center" }}>
             <h1 style={{ color: "#ffffff", fontSize: "3.5rem", marginBottom: "10px" }}>
               Tonight's Pick 🏆
             </h1>
             <p style={{ color: "var(--text-secondary)", fontSize: "1.2rem", marginBottom: "40px" }}>
                You both gave this a major thumbs up!
             </p>
             
             <div style={{ display: "flex", justifyContent: "center", marginBottom: "60px" }}>
                 <div style={{ 
                     transform: "scale(1.1)", 
                     boxShadow: "0 0 50px rgba(16, 185, 129, 0.3)",
                     borderRadius: "var(--card-radius)",
                     border: "2px solid #10b981"
                 }}>
                     <MovieCard movie={topMatch} />
                 </div>
             </div>

             {otherMatches.length > 0 && (
                 <>
                    <h3 style={{ color: "var(--text-primary)", fontSize: "1.8rem", marginBottom: "30px" }}>Alternative Matches ({otherMatches.length})</h3>
                    <div className="movie-grid">
                        {otherMatches.map(m => <MovieCard key={m.id} movie={m} />)}
                    </div>
                 </>
             )}

             <button className="secondary-btn" onClick={loadMovies} style={{ marginTop: "40px" }}>Play Again</button>
         </div>
      );
  }

  const currentMovie = movies[currentIndex];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minHeight: "80vh", padding: "40px 20px" }}>
       
       <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <h1 style={{ margin: 0, color: "#ffffff", fontSize: "2.5rem" }}>
             Match & Watch
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "10px" }}>
             Movie {currentIndex + 1} of {movies.length}
          </p>
       </div>

       {/* Controls Guide Row */}
       <div style={{ display: "flex", justifyContent: "space-between", width: "100%", maxWidth: "800px", marginBottom: "20px" }}>
           
           {/* Player 1 Status */}
           <div style={{ textAlign: "center", padding: "15px", background: "var(--glass-bg)", borderRadius: "16px", border: "1px solid var(--glass-border)", width: "180px", opacity: p1Vote ? 0.7 : 1 }}>
               <h3 style={{ color: p1Vote ? "#10b981" : "#f43f5e", marginBottom: "10px" }}>PLAYER 1</h3>
               {p1Vote ? (
                   <span style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#10b981" }}>Ready ✅</span>
               ) : (
                   <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                       <b>A</b> = Reject <br /> <b>D</b> = Like
                   </div>
               )}
           </div>

           {/* Player 2 Status */}
           <div style={{ textAlign: "center", padding: "15px", background: "var(--glass-bg)", borderRadius: "16px", border: "1px solid var(--glass-border)", width: "180px", opacity: p2Vote ? 0.7 : 1 }}>
               <h3 style={{ color: p2Vote ? "#10b981" : "#3b82f6", marginBottom: "10px" }}>PLAYER 2</h3>
               {p2Vote ? (
                   <span style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#10b981" }}>Ready ✅</span>
               ) : (
                   <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                       <b>←</b> = Reject <br /> <b>→</b> = Like
                   </div>
               )}
           </div>
       </div>

       {/* Active Movie Card Container */}
       <div style={{ 
           transform: isTransitioning ? 'scale(0.9) translateY(-20px)' : 'scale(1) translateY(0)',
           opacity: isTransitioning ? 0 : 1,
           transition: 'all 0.3s ease-in-out',
           display: "flex",
           justifyContent: "center"
       }}>
           {currentMovie && <MovieCard movie={currentMovie} />}
       </div>

    </div>
  );
};

export default MatchWatch;
