import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    // Temporary admin login
    // Backend/database baad mein connect karenge
    if (
      email === "admin@musafircafe.com" &&
      password === "admin123"
    ) {
      setError("");

      // Admin Dashboard par bhejo
      navigate("/admin/dashboard");
    } else {
      setError("Invalid Admin Email or Password");
    }
  };

  return (
    <div className="admin-login-page">

      <div className="admin-login-card">

        {/* Logo */}
        <div className="admin-logo">
          <img
            src="/public/logo.png"
            alt="Musafir Cafe"
          />
        </div>

        <h1>Admin Panel</h1>

        <p className="admin-subtitle">
          Musafir Cafe Management System
        </p>

        <form onSubmit={handleLogin}>

          {/* Email */}
          <div className="input-group">
            <label>Admin Email</label>

            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="input-group">
            <label>Password</label>

            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Error */}
          {error && (
            <p className="admin-error">
              {error}
            </p>
          )}

          {/* Login Button */}
          <button
            type="submit"
            className="admin-login-btn"
          >
            Login to Dashboard
          </button>

        </form>

        <button
          className="back-home"
          onClick={() => navigate("/")}
        >
          ← Back to Website
        </button>

      </div>

    </div>
  );
}

export default AdminLogin;