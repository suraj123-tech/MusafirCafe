import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./ForgotPassword.css";

const API_URL = "http://127.0.0.1:8000/api/users";

function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  // =====================================================
  // EMAIL
  // ForgotPassword.jsx se email state me aayega
  // =====================================================

  const email = location.state?.email || "";

  // =====================================================
  // FORM DATA
  // =====================================================

  const [otp, setOtp] = useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  // =====================================================
  // UI STATES
  // =====================================================

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  // =====================================================
  // PASSWORD VISIBILITY
  // =====================================================

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  // =====================================================
  // ERROR MESSAGE
  // =====================================================

  const getErrorMessage = (data) => {
    if (!data) {
      return "Something went wrong";
    }

    if (typeof data.detail === "string") {
      return data.detail;
    }

    if (Array.isArray(data.detail)) {
      return data.detail
        .map((item) => {
          if (typeof item === "string") {
            return item;
          }

          return item.msg || "Invalid input";
        })
        .join(", ");
    }

    if (typeof data.message === "string") {
      return data.message;
    }

    return "Something went wrong";
  };

  // =====================================================
  // RESET PASSWORD
  // =====================================================

  const handleResetPassword = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    // ===================================================
    // EMAIL CHECK
    // ===================================================

    if (!email) {
      setError(
        "Email information missing hai. Please Forgot Password se dobara start karein."
      );
      return;
    }

    // ===================================================
    // OTP CHECK
    // ===================================================

    if (!otp.trim()) {
      setError("Please enter OTP.");
      return;
    }

    if (otp.trim().length !== 6) {
      setError(
        "OTP 6 digits ka hona chahiye."
      );
      return;
    }

    // ===================================================
    // PASSWORD CHECK
    // ===================================================

    if (!newPassword) {
      setError(
        "Please enter new password."
      );
      return;
    }

    if (newPassword.length < 6) {
      setError(
        "Password minimum 6 characters ka hona chahiye."
      );
      return;
    }

    if (!confirmPassword) {
      setError(
        "Please confirm your password."
      );
      return;
    }

    if (
      newPassword !== confirmPassword
    ) {
      setError(
        "New password aur confirm password same nahi hain."
      );
      return;
    }

    setLoading(true);

    try {
      // =================================================
      // STEP 1
      // VERIFY OTP
      // =================================================

      const verifyResponse = await fetch(
        `${API_URL}/verify-otp`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            email: email
              .trim()
              .toLowerCase(),

            otp: otp.trim(),
          }),
        }
      );

      const verifyData =
        await verifyResponse.json();

      console.log(
        "VERIFY OTP RESPONSE:",
        verifyData
      );

      if (!verifyResponse.ok) {
        throw new Error(
          getErrorMessage(verifyData)
        );
      }

      // =================================================
      // STEP 2
      // RESET PASSWORD
      // =================================================

      const resetResponse = await fetch(
        `${API_URL}/reset-password`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            email: email
              .trim()
              .toLowerCase(),

            otp: otp.trim(),

            new_password:
              newPassword,

            confirm_password:
              confirmPassword,
          }),
        }
      );

      const resetData =
        await resetResponse.json();

      console.log(
        "RESET PASSWORD RESPONSE:",
        resetData
      );

      if (!resetResponse.ok) {
        throw new Error(
          getErrorMessage(resetData)
        );
      }

      // =================================================
      // SUCCESS
      // =================================================

      setMessage(
        "Password reset successfully! Login page par ja rahe hain..."
      );

      setOtp("");

      setNewPassword("");

      setConfirmPassword("");

      // =================================================
      // GO TO LOGIN
      // =================================================

      setTimeout(() => {
        navigate("/login");
      }, 1800);

    } catch (error) {
      console.error(
        "RESET PASSWORD ERROR:",
        error
      );

      setError(
        error.message ||
          "Password reset nahi ho paaya."
      );

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // BACK TO FORGOT PASSWORD
  // =====================================================

  const handleBack = () => {
    navigate("/forgot-password");
  };

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div className="forgot-page">

      <div className="forgot-card">

        {/* =================================================
            ICON
        ================================================= */}

        <div className="forgot-icon">
          🔐
        </div>

        {/* =================================================
            TITLE
        ================================================= */}

        <h1>
          Reset Password
        </h1>

        <p className="forgot-description">
          Enter the OTP sent to your email
          and create a new password.
        </p>

        {/* =================================================
            STEP INDICATOR
        ================================================= */}

        <div className="step-indicator">

          <div className="step active">
            1
          </div>

          <div className="line active" />

          <div className="step active">
            2
          </div>

        </div>

        {/* =================================================
            EMAIL
        ================================================= */}

        {email && (
          <div className="otp-info">

            OTP sent to:

            <strong>
              {email}
            </strong>

          </div>
        )}

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="forgot-error">
            {error}
          </div>
        )}

        {/* =================================================
            SUCCESS
        ================================================= */}

        {message && (
          <div className="forgot-success">
            {message}
          </div>
        )}

        {/* =================================================
            FORM
        ================================================= */}

        <form
          onSubmit={
            handleResetPassword
          }
        >

          {/* =================================================
              OTP
          ================================================= */}

          <label>
            Enter OTP
          </label>

          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="Enter 6 digit OTP"
            value={otp}
            onChange={(e) => {

              const value =
                e.target.value.replace(
                  /\D/g,
                  ""
                );

              setOtp(value);

            }}
            autoComplete="one-time-code"
            required
          />

          {/* =================================================
              NEW PASSWORD
          ================================================= */}

          <label>
            New Password
          </label>

          <div className="password-wrapper">

            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) =>
                setNewPassword(
                  e.target.value
                )
              }
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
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

          {/* =================================================
              CONFIRM PASSWORD
          ================================================= */}

          <label>
            Confirm Password
          </label>

          <div className="password-wrapper">

            <input
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(
                  e.target.value
                )
              }
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowConfirmPassword(
                  !showConfirmPassword
                )
              }
            >
              {showConfirmPassword
                ? "Hide"
                : "Show"}
            </button>

          </div>

          {/* =================================================
              PASSWORD RULE
          ================================================= */}

          <div className="password-rule">
            Password must be at least
            6 characters.
          </div>

          {/* =================================================
              RESET BUTTON
          ================================================= */}

          <button
            type="submit"
            className="forgot-btn"
            disabled={
              loading ||
              otp.length !== 6
            }
          >
            {loading
              ? "Resetting Password..."
              : "Verify OTP & Reset Password"}
          </button>

          {/* =================================================
              BACK
          ================================================= */}

          <button
            type="button"
            className="back-step-btn"
            onClick={handleBack}
          >
            ← Change Email
          </button>

        </form>

        {/* =================================================
            BACK TO LOGIN
        ================================================= */}

        <Link
          to="/login"
          className="back-login"
        >
          ← Back to Login
        </Link>

        {/* =================================================
            SIGNUP
        ================================================= */}

        <p className="signup-text">

          Don't have an account?

          {" "}

          <Link to="/signup">
            Sign Up
          </Link>

        </p>

      </div>

    </div>
  );
}

export default ResetPassword;