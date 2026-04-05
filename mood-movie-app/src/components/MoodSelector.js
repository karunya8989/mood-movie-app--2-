import React, { useState, useEffect } from "react";

const MoodSelector = ({ onMoodSelect, loading }) => {
  const [text, setText] = useState(() => sessionStorage.getItem("lastMoodText") || "");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("moodHistory")) || [];
    setHistory(saved);
  }, []);

  const saveHistory = (term) => {
    const termLower = term.toLowerCase();
    const existing = JSON.parse(localStorage.getItem("moodHistory")) || [];
    // Remove if exists to bring to front
    const filtered = existing.filter(t => t.toLowerCase() !== termLower);
    const updated = [term, ...filtered].slice(0, 5); // Keep last 5 searches
    localStorage.setItem("moodHistory", JSON.stringify(updated));
    setHistory(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim().length > 2) {
      const term = text.trim();
      onMoodSelect(term);
      saveHistory(term);
      sessionStorage.setItem("lastMoodText", term);
    }
  };

  const handleHistoryClick = (term) => {
    if (loading) return;
    setText(term);
    onMoodSelect(term);
    saveHistory(term);
    sessionStorage.setItem("lastMoodText", term);
  };

  return (
    <div className="mood-ai-container">
      <h3>Tell me how you feel...</h3>
      <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
        Our AI will analyze your mood and recommend the perfect movies.
      </p>
      <form onSubmit={handleSubmit} className="mood-form">
        <input
          type="text"
          placeholder="E.g., I had a terrible day and need something to make me laugh..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={loading}
          autoFocus
        />
        <button type="submit" disabled={loading || text.length < 3} className="primary-btn pulse-glow">
          {loading ? "Analyzing..." : "Find Movies"}
        </button>
      </form>

      {/* History Tags */}
      {history.length > 0 && (
        <div style={{ marginTop: "20px", display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
          <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Recent:</span>
          {history.map((term, i) => (
            <span 
              key={i} 
              onClick={() => handleHistoryClick(term)} 
              style={{ 
                padding: "6px 14px", 
                background: "rgba(255,255,255,0.05)", 
                borderRadius: "20px", 
                cursor: loading ? "not-allowed" : "pointer", 
                fontSize: "0.85rem", 
                color: "var(--text-primary)", 
                border: "1px solid rgba(255,255,255,0.1)", 
                transition: "all 0.2s ease" 
              }} 
              onMouseEnter={e => !loading && (e.currentTarget.style.borderColor = "var(--accent-color)")} 
              onMouseLeave={e => !loading && (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
            >
              {term}
            </span>
          ))}
          <button 
            type="button" 
            onClick={() => {
              localStorage.removeItem("moodHistory");
              setHistory([]);
            }} 
            style={{
              padding: "4px 10px", 
              background: "transparent", 
              border: "1px solid rgba(239, 68, 68, 0.4)", 
              color: "#ef4444", 
              borderRadius: "12px", 
              cursor: "pointer", 
              fontSize: "0.8rem",
              marginLeft: "10px",
              transition: "all 0.2s"
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};

export default MoodSelector;