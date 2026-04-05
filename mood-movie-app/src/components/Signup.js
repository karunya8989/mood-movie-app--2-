import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import { apiUrl } from "../apiBase";

const Signup = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!username || !password || !confirmPassword) {
      setError("All fields are required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 4) {
      setError("Password must be at least 4 characters");
      return;
    }

    try {
      const response = await fetch(apiUrl("/api/register"), {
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
        setError("");
        addToast("🎉 Registration successful! Redirecting...", "success");
        setTimeout(() => navigate("/login"), 1500);
      } else {
        setError(data.message || "Registration failed");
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
        <h2 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#fff', marginBottom: '10px' }}>Join CineMatch</h2>
        <p style={{ color: '#94a3b8', marginBottom: '30px' }}>Create an account to start curating.</p>

        <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#ec4899'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#ec4899'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#ec4899'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
          />

          {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '10px', borderRadius: '8px', fontSize: '0.9rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}

          <button type="submit" style={btnStyle}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            Create Account
          </button>
        </form>

        <p style={{ marginTop: '30px', color: '#94a3b8' }}>
          Already signed up? <span onClick={() => navigate('/login')} style={{ color: '#f43f5e', cursor: 'pointer', fontWeight: 'bold' }}>Log in</span>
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
  background: 'linear-gradient(135deg, #f43f5e, #ec4899)', color: '#fff',
  fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer',
  transition: 'transform 0.2s', boxShadow: '0 10px 20px rgba(244, 63, 94, 0.3)'
};

export default Signup;