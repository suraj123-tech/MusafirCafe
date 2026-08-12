import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./ForgotPassword.css";

const API_URL = "http://127.0.0.1:8000/api/users";

function ForgotPassword() {
  const navigate = useNavigate();

  // =====================================================
  // STEP
  // 1 = Email + CAPTCHA
  // 2 = Security Question
  // 3 = New Password
  // =====================================================

  const [step, setStep] = useState(1);

  // =====================================================
  // FORM DATA
  // =====================================================

  const [email, setEmail] = useState("");

  const [captchaId, setCaptchaId] = useState("");
  const [captchaQuestion, setCaptchaQuestion] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");

  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // =====================================================
  // UI STATES
  // =====================================================

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // =====================================================
  // PASSWORD VISIBILITY
  // =====================================================

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  // =====================================================
  // LOAD CAPTCHA
  // =====================================================

  useEffect(() => {
    loadCaptcha();
  }, []);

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
  // LOAD CAPTCHA
  // =====================================================

  const loadCaptcha = async () => {
    setError("");
    setCaptchaAnswer("");

    try {
      const response = await fetch(`${API_URL}/captcha`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });

      const data = await response.json();

      console.log("CAPTCHA RESPONSE:", data);

      if (!response.ok) {
        throw new Error(getErrorMessage(data));
      }

      setCaptchaId(data.captcha_id);
      setCaptchaQuestion(data.question);
    } catch (error) {
      console.error("CAPTCHA ERROR:", error);

      setError(
        error.message || "CAPTCHA load nahi ho raha hai."
      );
    }
  };

  // =====================================================
  // STEP 1
  // EMAIL + CAPTCHA
  // =====================================================

  const handleVerifyCaptcha = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!captchaId) {
      setError(
        "CAPTCHA load nahi hua. Refresh CAPTCHA karein."
      );
      return;
    }

    if (!captchaAnswer.trim()) {
      setError("Please solve the CAPTCHA.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/forgot-password`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            captcha_id: captchaId,
            captcha_answer: captchaAnswer.trim(),
          }),
        }
      );

      const data = await response.json();

      console.log(
        "FORGOT PASSWORD RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(getErrorMessage(data));
      }

      // =================================================
      // SECURITY QUESTION RECEIVED
      // =================================================

      setSecurityQuestion(
        data.security_question || ""
      );

      setSecurityAnswer("");
      setCaptchaAnswer("");

      setMessage(
        "CAPTCHA verified. Ab security question ka answer dein."
      );

      // =================================================
      // GO TO STEP 2
      // =================================================

      setStep(2);
    } catch (error) {
      console.error(
        "FORGOT PASSWORD ERROR:",
        error
      );

      setError(
        error.message ||
          "Password reset request nahi ho paaya."
      );

      // New CAPTCHA
      loadCaptcha();
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // STEP 2
  // VERIFY SECURITY ANSWER
  // =====================================================

  const handleVerifySecurityAnswer = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!securityAnswer.trim()) {
      setError("Please enter your security answer.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/verify-security-answer`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            security_answer:
              securityAnswer.trim(),
          }),
        }
      );

      const data = await response.json();

      console.log(
        "SECURITY ANSWER RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data)
        );
      }

      // =================================================
      // SECURITY ANSWER VERIFIED
      // =================================================

      setMessage(
        "Security answer verified successfully."
      );

      // =================================================
      // GO TO STEP 3
      // =================================================

      setStep(3);
    } catch (error) {
      console.error(
        "SECURITY ANSWER ERROR:",
        error
      );

      setError(
        error.message ||
          "Security answer verify nahi ho paaya."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // STEP 3
  // RESET PASSWORD
  // =====================================================

  const handleResetPassword = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    // ===================================================
    // NEW PASSWORD
    // ===================================================

    if (!newPassword) {
      setError(
        "Please enter new password."
      );
      return;
    }

    // ===================================================
    // PASSWORD LENGTH
    // ===================================================

    if (newPassword.length < 6) {
      setError(
        "Password minimum 6 characters ka hona chahiye."
      );
      return;
    }

    // ===================================================
    // CONFIRM PASSWORD
    // ===================================================

    if (newPassword !== confirmPassword) {
      setError(
        "New password aur confirm password same nahi hain."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/reset-password`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            email: email.trim().toLowerCase(),

            security_answer:
              securityAnswer.trim(),

            new_password: newPassword,

            confirm_password:
              confirmPassword,
          }),
        }
      );

      const data = await response.json();

      console.log(
        "RESET PASSWORD RESPONSE:",
        data
      );

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data)
        );
      }

      // =================================================
      // SUCCESS
      // =================================================

      setMessage(
        "Password reset successfully! Login page par ja rahe hain..."
      );

      setNewPassword("");
      setConfirmPassword("");
      setSecurityAnswer("");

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
  // BACK TO EMAIL
  // =====================================================

  const handleBackToEmail = () => {
    setStep(1);

    setSecurityQuestion("");
    setSecurityAnswer("");

    setNewPassword("");
    setConfirmPassword("");

    setError("");
    setMessage("");

    loadCaptcha();
  };

  // =====================================================
  // BACK TO SECURITY QUESTION
  // =====================================================

  const handleBackToSecurity = () => {
    setStep(2);

    setNewPassword("");
    setConfirmPassword("");

    setError("");
    setMessage("");
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="forgot-page">

      <div className="forgot-card">

        {/* ICON */}

        <div className="forgot-icon">
          🔐
        </div>

        {/* TITLE */}

        <h1>
          Forgot Password?
        </h1>

        <p className="forgot-description">

          {step === 1 &&
            "Enter your registered email and solve the CAPTCHA."}

          {step === 2 &&
            "Answer your security question to continue."}

          {step === 3 &&
            "Create a new password for your account."}

        </p>

        {/* =================================================
            STEP INDICATOR
        ================================================= */}

        <div className="step-indicator">

          <div
            className={
              step >= 1
                ? "step active"
                : "step"
            }
          >
            1
          </div>

          <div
            className={
              step >= 2
                ? "line active"
                : "line"
            }
          />

          <div
            className={
              step >= 2
                ? "step active"
                : "step"
            }
          >
            2
          </div>

          <div
            className={
              step >= 3
                ? "line active"
                : "line"
            }
          />

          <div
            className={
              step >= 3
                ? "step active"
                : "step"
            }
          >
            3
          </div>

        </div>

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
            STEP 1
            EMAIL + CAPTCHA
        ================================================= */}

        {step === 1 && (
          <form onSubmit={handleVerifyCaptcha}>

            {/* EMAIL */}

            <label>
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              autoComplete="email"
              required
            />

            {/* CAPTCHA HEADER */}

            <div className="captcha-header">

              <label>
                Security CAPTCHA
              </label>

              <button
                type="button"
                className="refresh-captcha"
                onClick={loadCaptcha}
              >
                ↻ Refresh
              </button>

            </div>

            {/* CAPTCHA */}

            <div className="captcha-box">

              <span className="captcha-question">
                {captchaQuestion ||
                  "Loading CAPTCHA..."}
              </span>

            </div>

            {/* CAPTCHA ANSWER */}

            <input
              type="text"
              className="captcha-input"
              placeholder="Enter CAPTCHA answer"
              value={captchaAnswer}
              onChange={(e) =>
                setCaptchaAnswer(
                  e.target.value
                )
              }
              autoComplete="off"
              required
            />

            {/* VERIFY BUTTON */}

            <button
              type="submit"
              className="forgot-btn"
              disabled={
                loading ||
                !captchaId
              }
            >
              {loading
                ? "Verifying..."
                : "Verify CAPTCHA"}
            </button>

          </form>
        )}

        {/* =================================================
            STEP 2
            SECURITY QUESTION
        ================================================= */}

        {step === 2 && (
          <form
            onSubmit={
              handleVerifySecurityAnswer
            }
          >

            {/* EMAIL INFO */}

            <div className="otp-info">

              Account:

              <strong>
                {email}
              </strong>

            </div>

            {/* SECURITY QUESTION */}

            <label>
              Security Question
            </label>

            <div className="security-question-box">
              {securityQuestion}
            </div>

            {/* SECURITY ANSWER */}

            <label>
              Security Answer
            </label>

            <input
              type="text"
              placeholder="Enter your security answer"
              value={securityAnswer}
              onChange={(e) =>
                setSecurityAnswer(
                  e.target.value
                )
              }
              autoComplete="off"
              required
            />

            {/* VERIFY BUTTON */}

            <button
              type="submit"
              className="forgot-btn"
              disabled={
                loading ||
                !securityAnswer.trim()
              }
            >
              {loading
                ? "Verifying Answer..."
                : "Verify Security Answer"}
            </button>

            {/* BACK */}

            <button
              type="button"
              className="back-step-btn"
              onClick={
                handleBackToEmail
              }
            >
              ← Change Email
            </button>

          </form>
        )}

        {/* =================================================
            STEP 3
            NEW PASSWORD
        ================================================= */}

        {step === 3 && (
          <form
            onSubmit={handleResetPassword}
          >

            {/* EMAIL INFO */}

            <div className="otp-info">

              Resetting password for:

              <strong>
                {email}
              </strong>

            </div>

            {/* NEW PASSWORD */}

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

            {/* CONFIRM PASSWORD */}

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

            {/* PASSWORD RULE */}

            <div className="password-rule">
              Password must be at least
              6 characters.
            </div>

            {/* RESET BUTTON */}

            <button
              type="submit"
              className="forgot-btn"
              disabled={
                loading ||
                !newPassword ||
                !confirmPassword
              }
            >
              {loading
                ? "Resetting Password..."
                : "Reset Password"}
            </button>

            {/* BACK TO SECURITY */}

            <button
              type="button"
              className="back-step-btn"
              onClick={
                handleBackToSecurity
              }
            >
              ← Back to Security Question
            </button>

          </form>
        )}

        {/* =================================================
            BACK LOGIN
        ================================================= */}

        <Link
          to="/login"
          className="back-login"
        >
          ← Back to Login
        </Link>

        {/* SIGNUP */}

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

export default ForgotPassword;