import React from "react";
import { Link, useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar";

const Navbar = ({ isLoggedIn, setIsLoggedIn, darkMode, setDarkMode }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    navigate("/");
  };

  return (
    <nav className="navbar" style={{
      background: darkMode ? 'linear-gradient(180deg, rgba(11, 15, 25, 0.95) 0%, rgba(11, 15, 25, 0.8) 100%)' : 'rgba(255,255,255,0.8)',
      boxShadow: darkMode ? '0 10px 40px rgba(0,0,0,0.6)' : '0 10px 40px rgba(0,0,0,0.1)',
      display: 'flex',
      justifyContent: 'center',
      padding: '15px 5% 10px',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      marginBottom: '30px'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: '1400px', gap: '15px', margin: '0 auto' }}>
        {/* TOP ROW: Logo, Search, Main Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          
          {/* Left: Logo */}
          <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start' }}>
            <h2
              style={{
                margin: 0,
                background: 'linear-gradient(to right, #f43f5e, #8b5cf6, #3b82f6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontSize: '2.2rem',
                fontWeight: '900',
                cursor: 'pointer',
                letterSpacing: '-1px',
                display: 'flex',
                alignItems: 'center',
                padding: 0,
                whiteSpace: 'nowrap'
              }}
              onClick={() => navigate('/')}
            >
              🎬 CineMatch
            </h2>
          </div>

          {/* Center: Search Bar */}
          <div style={{ display: 'flex', justifyContent: 'center', width: '100%', maxWidth: '400px', padding: '0 20px' }}>
            <SearchBar />
          </div>
          
          {/* Right: Navigation Links */}
          <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '25px', whiteSpace: 'nowrap' }}>
            <Link to="/" style={{...linkStyle}}>Discover</Link>
            <Link to="/movie-dna" style={{...linkStyle}}>Movie DNA</Link>
            <Link to="/watch-party" style={{...linkStyle}}>Watch Party</Link>
            <Link to="/match-and-watch" style={{...linkStyle}}>Match & Watch</Link>
          </div>
        </div>

        {/* SECOND ROW / SUB-ROW: Auth Buttons & Theme Toggle */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            {!isLoggedIn && <Link to="/login" style={{...linkStyle}}>Log In</Link>}
            {!isLoggedIn && (
              <Link to="/signup" style={{ ...btnStyle, background: 'linear-gradient(135deg, #3b82f6, #6366f1)', boxShadow: '0 5px 20px rgba(59, 130, 246, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '44px', boxSizing: 'border-box' }}>
                Sign Up
              </Link>
            )}

            {isLoggedIn && <Link to="/profile" style={{ ...linkStyle, color: '#f43f5e' }}>My Wishlist ❤️</Link>}
            {isLoggedIn && (
              <button onClick={handleLogout} style={{ ...btnStyle, background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '44px', boxSizing: 'border-box' }}>
                Logout
              </button>
            )}

            <button 
              onClick={() => {
                const nextMode = !darkMode;
                setDarkMode(nextMode);
                if(nextMode) {
                  document.body.classList.remove('light-theme');
                } else {
                  document.body.classList.add('light-theme');
                }
              }} 
              style={{
                ...btnStyle, 
                background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', 
                color: darkMode ? '#fff' : '#000', 
                border: darkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)', 
                width: '44px',
                height: '44px',
                padding: 0,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box'
              }}
              title="Toggle Theme"
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

const linkStyle = {
  color: '#ffffff',
  textDecoration: 'none',
  fontSize: '1.1rem',
  fontWeight: '600',
  transition: 'color 0.2s',
};

const btnStyle = {
  display: 'inline-block',
  border: 'none',
  padding: '10px 22px',
  borderRadius: '12px',
  fontWeight: '800',
  cursor: 'pointer',
  textDecoration: 'none',
  fontSize: '1.05rem',
  transition: 'all 0.2s',
  color: 'white'
};

export default Navbar;