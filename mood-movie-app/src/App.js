import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Insights from "./pages/Insights.jsx";
import MovieDetail from "./components/MovieDetail";
import Profile from "./components/Profile";
import Navbar from "./components/Navbar";
import MovieDNA from "./components/MovieDNA";
import WatchParty from "./components/WatchParty";
import MatchWatch from "./components/MatchWatch";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem("token"));
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const syncAuth = () => setIsLoggedIn(!!localStorage.getItem("token"));
    window.addEventListener("focus", syncAuth);
    const onStorage = (e) => {
      if (e.key === "token" || e.key === null) {
        syncAuth();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("focus", syncAuth);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return (
    <Router>
      <Navbar
        isLoggedIn={isLoggedIn}
        setIsLoggedIn={setIsLoggedIn}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
      <Routes>
        <Route path="/" element={<Home isLoggedIn={isLoggedIn} />} />
        <Route path="/movie-dna" element={<MovieDNA isLoggedIn={isLoggedIn} />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/watch-party" element={<WatchParty isLoggedIn={isLoggedIn} />} />
        <Route path="/match-and-watch" element={<MatchWatch />} />
        <Route path="/signup" element={<Register />} />
        <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
        <Route path="/movie/:id" element={<MovieDetail />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Router>
  );
}

export default App;
