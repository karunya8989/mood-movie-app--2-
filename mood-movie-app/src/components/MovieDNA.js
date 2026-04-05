import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../apiBase";

const QUESTIONS = [
  {
    id: "genre",
    title: "What genre do you prefer today?",
    type: "single",
    options: ["Action", "Comedy", "Drama", "Sci-Fi", "Romance", "Thriller"]
  },
  {
    id: "mood",
    title: "What's your current mood?",
    type: "single",
    options: ["happy", "intense", "chill", "emotional"]
  },
  {
    id: "duration",
    title: "How much time do you have?",
    type: "single",
    options: ["short", "medium", "long"]
  },
  {
    id: "language",
    title: "Preferred language?",
    type: "single",
    options: ["English", "Spanish", "French", "Korean", "Hindi"]
  },
  {
    id: "intensity",
    title: "Content intensity?",
    type: "single",
    options: ["light", "moderate", "heavy"]
  },
  {
    id: "era",
    title: "Which era?",
    type: "single",
    options: ["classic", "modern", "latest"]
  }
];

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

const MovieDNA = ({ isLoggedIn }) => {
  const [step, setStep] = useState(0);
  const [movieDNA, setMovieDNA] = useState({
    genre: "",
    mood: "",
    duration: "",
    language: "",
    intensity: "",
    era: ""
  });
  
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const navigate = useNavigate();

  const handleSelect = (id, option) => {
    if (isTransitioning || isProcessing) return;
    
    // 1. Immediately save the answer
    const newDNA = { ...movieDNA, [id]: option };
    setMovieDNA(newDNA);
    
    // 2. Automatically navigate to the next step
    setIsTransitioning(true);
    setTimeout(() => {
      setIsTransitioning(false);
      goToNextStep(newDNA);
    }, 400); // Slight animation delay for smooth feel
  };

  const goToNextStep = async (currentDNA) => {
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      setIsProcessing(true);
      const movies = await fetchRecommendationsSafe(currentDNA);
      navigate("/insights", { state: { movies, dna: currentDNA, type: 'dna' } });
    }
  };

  const prevStep = () => {
    if (step > 0) setStep(step - 1);
  };

  const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const handleSurpriseMe = async () => {
    if (isProcessing) return;
    const randomDNA = {
      genre: pickRandom(QUESTIONS[0].options),
      mood: pickRandom(QUESTIONS[1].options),
      duration: pickRandom(QUESTIONS[2].options),
      language: pickRandom(QUESTIONS[3].options),
      intensity: pickRandom(QUESTIONS[4].options),
      era: pickRandom(QUESTIONS[5].options)
    };
    
    setMovieDNA(randomDNA);
    setStep(QUESTIONS.length - 1);
    setIsProcessing(true);
    const movies = await fetchRecommendationsSafe(randomDNA);
    navigate("/insights", { state: { movies, dna: randomDNA, type: 'dna' } });
  };

  async function fetchFallbackMovies() {
    try {
      // Try relaxed filters (if supported, otherwise it falls through)
      const res = await fetch(apiUrl("/api/recommend/dna?mode=relaxed"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(movieDNA)
      });
      const data = await res.json();

      if (data && data.movies && data.movies.length > 0) return data.movies;

      // Final fallback → trending
      const trending = await fetch(apiUrl("/api/tmdb/trending"));
      const trendingData = await trending.json();
      return trendingData.results || trendingData || [];

    } catch {
      // LAST RESORT (STATIC FAKE DATA)
      return [
        { id: "fake1", title: "Inception", poster_path: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg", vote_average: 8.8 },
        { id: "fake2", title: "Interstellar", poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", vote_average: 8.6 },
        { id: "fake3", title: "The Dark Knight", poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg", vote_average: 9.0 }
      ];
    }
  }

  async function fetchRecommendationsSafe(dna) {
    let finalMovies = [];
    try {
      const res = await fetch(apiUrl("/api/recommend/dna"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dna)
      });
      const data = await res.json();

      if (!data || !data.movies || data.movies.length === 0) {
        finalMovies = await fetchFallbackMovies();
      } else {
        finalMovies = data.movies;
      }
    } catch (error) {
      console.log("API failed, using fallback");
      finalMovies = await fetchFallbackMovies();
    }

    console.log("DNA:", dna);
    console.log("Movies returned:", finalMovies.length);

    // Optional delay and shuffle for demo
    await new Promise(r => setTimeout(r, 1000));
    return shuffle(finalMovies);
  }

  if (isProcessing) {
    return (
      <div style={{ padding: "60px 5%", minHeight: "80vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
         <div style={{ textAlign: "center" }}>
            <div className="pulse-glow" style={{ width: "60px", height: "60px", borderRadius: "50%", background: "var(--accent-color)", margin: "0 auto 20px auto" }}></div>
            <h2 style={{ color: "#ffffff" }}>Analyzing your Movie DNA...</h2>
         </div>
      </div>
    );
  }

  const currentQ = QUESTIONS[step];

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh", padding: "20px" }}>
      <div 
        className="auth-card" 
        style={{ 
          maxWidth: "600px", 
          width: "100%", 
          padding: "40px", 
          borderRadius: "24px",
          transition: "opacity 0.3s ease-in-out, transform 0.3s ease-in-out",
          opacity: isTransitioning ? 0 : 1,
          transform: isTransitioning ? "translateY(10px)" : "translateY(0)"
        }}
      >
        <div style={{ marginBottom: "30px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, padding: 0, fontSize: "1.8rem", color: "#ffffff" }}>
            Movie DNA
          </h2>
          <span style={{ color: "var(--text-secondary)", fontWeight: "600" }}>
            Step {step + 1} of {QUESTIONS.length}
          </span>
        </div>
        
        {/* Progress Bar Bonus */}
        <div style={{ width: "100%", height: "4px", backgroundColor: "var(--glass-bg)", borderRadius: "2px", marginBottom: "30px" }}>
          <div style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%`, height: "100%", backgroundColor: "var(--accent-color)", borderRadius: "2px", transition: "width 0.4s ease" }}></div>
        </div>

        <h3 style={{ color: "var(--text-primary)", fontSize: "1.5rem", marginBottom: "30px", textAlign: "left" }}>
          {currentQ.title}
        </h3>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "15px", marginBottom: "40px" }}>
          {currentQ.options.map(opt => {
            const isSelected = movieDNA[currentQ.id] === opt;
              
            return (
              <button 
                key={opt}
                onClick={() => handleSelect(currentQ.id, opt)}
                disabled={isTransitioning}
                style={{
                  background: isSelected ? "var(--accent-color)" : "var(--glass-bg)",
                  color: isSelected ? "white" : "var(--text-primary)",
                  border: `1px solid ${isSelected ? "var(--accent-color)" : "var(--glass-border)"}`,
                  padding: "12px 24px",
                  borderRadius: "30px",
                  fontSize: "1.1rem",
                  cursor: isTransitioning ? "default" : "pointer",
                  transition: "all 0.3s",
                  boxShadow: isSelected ? "0 4px 15px var(--accent-glow)" : "none"
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {step > 0 ? (
            <button 
              className="secondary-btn" 
              onClick={prevStep}
              disabled={isTransitioning}
            >
              Back
            </button>
          ) : (
             <div></div>
          )}
        </div>
        
        <div style={{ textAlign: "center", marginTop: "30px", paddingTop: "20px", borderTop: "1px solid var(--glass-border)" }}>
           <button 
              onClick={handleSurpriseMe}
              disabled={isTransitioning}
              style={{
                background: "transparent",
                color: "var(--text-secondary)",
                border: "none",
                cursor: "pointer",
                fontSize: "1rem",
                textDecoration: "underline",
                textUnderlineOffset: "4px"
              }}
           >
             ✨ Surprise Me
           </button>
        </div>
      </div>
    </div>
  );
};

export default MovieDNA;
