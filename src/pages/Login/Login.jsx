import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================================================
  // LOGIN
  // =========================================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/users/login",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      console.log("LOGIN RESPONSE:", data);

      if (!response.ok) {
        throw new Error(
          data.detail || "Login failed"
        );
      }

      // =====================================================
      // CHECK USER
      // =====================================================

      if (!data.user) {
        throw new Error(
          "Login successful but user information was not received."
        );
      }

      // =====================================================
      // NORMALIZE USER ID
      // =====================================================

      const backendUser = data.user;

      const userId =
        backendUser.id ||
        backendUser.user_id ||
        backendUser.userId;

      if (!userId) {
        console.error(
          "USER ID NOT FOUND:",
          backendUser
        );

        throw new Error(
          "User ID backend se nahi mila."
        );
      }

      // =====================================================
      // CREATE STANDARD USER OBJECT
      // =====================================================

      const userData = {
        ...backendUser,

        id: Number(userId),

        name: backendUser.name || "",

        email:
          backendUser.email ||
          email.trim().toLowerCase(),

        phone: backendUser.phone || "",
      };

      // =====================================================
      // SAVE USER
      // =====================================================

      localStorage.setItem(
        "user",
        JSON.stringify(userData)
      );

      // Debug
      console.log(
        "USER SAVED IN LOCALSTORAGE:",
        userData
      );

      // =====================================================
      // GO USER DASHBOARD
      // =====================================================

      navigate("/user/dashboard");

    } catch (error) {
      console.error(
        "LOGIN ERROR:",
        error
      );

      setError(
        error.message ||
        "Login failed"
      );

    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // UI
  // =========================================================

  return (
    <>
      <Navbar />

      <div className="login-page">

        <div className="login-card">

          <h1>
            Welcome Back
          </h1>

          <p>
            Login to Musafir Cafe
          </p>

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>

            {/* EMAIL */}

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

            {/* PASSWORD */}

            <div className="password-box">

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                placeholder="Password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
              />

              <button
                type="button"
                className="show-btn"
                onClick={() =>
                  setShowPassword(
                    !showPassword
                  )
                }
              >
                {showPassword
                  ? "Hide"
                  : "Show"}
              </button>

            </div>

            {/* OPTIONS */}

            <div className="options">

              <label>
                <input
                  type="checkbox"
                />

                Remember Me
              </label>

              <Link to="/forgot-password">
                Forgot Password?
              </Link>

            </div>

            {/* LOGIN */}

            <button
              type="submit"
              className="login-btn"
              disabled={loading}
            >
              {loading
                ? "Logging in..."
                : "Login"}
            </button>

          </form>

          <div className="divider">
            OR
          </div>

          <button
            type="button"
            className="google-btn"
          >
            Continue with Google
          </button>

          <p className="signup-link">

            Don't have an account?

            <Link to="/signup">
              Sign Up
            </Link>

          </p>

        </div>

      </div>
    </>
  );
}

export default Login;