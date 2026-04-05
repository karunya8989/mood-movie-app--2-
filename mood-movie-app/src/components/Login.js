import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { apiUrl } from "../apiBase";

const Login = ({ setIsLoggedIn }) => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }

    try {
      const response = await fetch(apiUrl("/api/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      let data = {};
      try {
        const text = await response.text();
        if (text) data = JSON.parse(text);
      } catch {
        setError("Invalid response from server");
        return;
      }

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("loggedInUser", data.user.username);
        
        // Fetch persistent cloud data seamlessly
        try {
          const syncRes = await fetch(apiUrl("/api/user/data"), {
            headers: { "Authorization": data.token }
          });
          if (syncRes.ok) {
            const syncData = await syncRes.json();
            localStorage.setItem("wishlist", JSON.stringify(syncData.wishlist || []));
            localStorage.setItem("movieRatings", JSON.stringify(syncData.ratings || {}));
          }
        } catch(e) { console.error("Cloud data pull failed"); }

        setIsLoggedIn(true);
        addToast("✅ Login successful!", "success");
        navigate("/profile");
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Is the backend running on port 5000?");
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center',
      background: 'radial-gradient(circle at center, #1e1b4b 0%, #0b0f19 100%)',
      padding: '20px'
    }}>
      <div style={{
        background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(20px)',
        padding: '50px 40px', borderRadius: '24px', width: '100%', maxWidth: '420px',
        border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
        textAlign: 'center'
      }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#fff', marginBottom: '10px' }}>Welcome Back</h2>
        <p style={{ color: '#94a3b8', marginBottom: '30px' }}>Log in to access your cinematic universe.</p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#6366f1'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
          />

          {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '10px', borderRadius: '8px', fontSize: '0.9rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}

          <button type="submit" style={btnStyle}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            Log In
          </button>
        </form>

        <p style={{ marginTop: '30px', color: '#94a3b8' }}>
          Don't have an account? <span onClick={() => navigate('/signup')} style={{ color: '#8b5cf6', cursor: 'pointer', fontWeight: 'bold' }}>Sign up</span>
        </p>
      </div>
    </div>
  );
};

const inputStyle = {
  width: '100%', padding: '15px 20px', borderRadius: '12px', boxSizing: 'border-box',
  background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
  color: '#fff', fontSize: '1rem', outline: 'none', transition: 'border-color 0.2s'
};

const btnStyle = {
  width: '100%', padding: '16px', borderRadius: '12px', border: 'none',
  background: 'linear-gradient(135deg, #4f46e5, #8b5cf6)', color: '#fff',
  fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer',
  transition: 'transform 0.2s', boxShadow: '0 10px 20px rgba(99, 102, 241, 0.3)'
};

export default Login;