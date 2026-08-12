import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Signup.css";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    securityQuestion: "",
    securityAnswer: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Password match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    // Password length
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    // Security question
    if (!formData.securityQuestion) {
      setError("Please select a security question.");
      return;
    }

    // Security answer
    if (!formData.securityAnswer.trim()) {
      setError("Please enter your security answer.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/users/signup",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },

          body: JSON.stringify({
            name: formData.fullName.trim(),

            email: formData.email
              .trim()
              .toLowerCase(),

            phone: formData.phone.trim(),

            password: formData.password,

            security_question:
              formData.securityQuestion,

            security_answer:
              formData.securityAnswer
                .trim()
                .toLowerCase(),
          }),
        }
      );

      const data = await response.json();

      console.log("SIGNUP RESPONSE:", data);

      if (!response.ok) {
        let errorMessage = "Signup failed.";

        if (typeof data.detail === "string") {
          errorMessage = data.detail;
        } else if (Array.isArray(data.detail)) {
          errorMessage = data.detail
            .map(
              (item) =>
                item.msg || "Invalid input"
            )
            .join(", ");
        } else if (data.message) {
          errorMessage = data.message;
        }

        throw new Error(errorMessage);
      }

      // Success
      setSuccess(
        "Account created successfully!"
      );

      // Clear form
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        securityQuestion: "",
        securityAnswer: "",
      });

      // Go to login
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      console.error(
        "SIGNUP ERROR:",
        error
      );

      setError(
        error.message ||
          "Unable to connect to server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">

      <div className="signup-card">

        <h1>Musafir Cafe</h1>

        <h2>Create Account</h2>

        <p className="signup-subtitle">
          Create your Musafir Cafe account
        </p>

        {/* ERROR */}
        {error && (
          <div className="signup-error">
            {error}
          </div>
        )}

        {/* SUCCESS */}
        {success && (
          <div className="signup-success">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* FULL NAME */}
          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
            autoComplete="name"
            required
          />

          {/* EMAIL */}
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          {/* PHONE */}
          <input
            type="tel"
            name="phone"
            placeholder="Mobile Number"
            value={formData.phone}
            onChange={handleChange}
            autoComplete="tel"
            required
          />

          {/* PASSWORD */}
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />

          {/* CONFIRM PASSWORD */}
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />

          {/* SECURITY QUESTION */}
          <select
            name="securityQuestion"
            value={formData.securityQuestion}
            onChange={handleChange}
            required
          >
            <option value="">
              Select Security Question
            </option>

            <option value="What is your mother's maiden name?">
              What is your mother's maiden name?
            </option>

            <option value="What was the name of your first school?">
              What was the name of your first school?
            </option>

            <option value="What is your favorite food?">
              What is your favorite food?
            </option>

            <option value="What is your birthplace?">
              What is your birthplace?
            </option>

            <option value="What was your childhood nickname?">
              What was your childhood nickname?
            </option>
          </select>

          {/* SECURITY ANSWER */}
          <input
            type="text"
            name="securityAnswer"
            placeholder="Enter Security Answer"
            value={formData.securityAnswer}
            onChange={handleChange}
            autoComplete="off"
            required
          />

          {/* CREATE ACCOUNT */}
          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </button>

        </form>

        <p className="signup-login-link">
          Already have an account?

          <Link to="/login">
            {" "}Login
          </Link>
        </p>

      </div>

    </div>
  );
}

export default Signup;