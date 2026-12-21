
import React, { useState } from "react";
import axios from "axios";

function Register({ setPage }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Handles new user registration
  async function handleRegister(e) {
    e.preventDefault();

    if (loading) return;

    if (password.length < 8) {
      alert("Password must contain at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      // Sends registration details to deployed backend
      await axios.post(
        "https://chatbox-b45m.onrender.com/api/auth/register",
        { username, email, password }
      );

      alert("Registration Successful");
      setPage("login");

    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Registration Failed");

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <div className="brand-content">
          <div className="brand-logo">
            <span className="brand-logo-icon">C</span>
            <span>chatbox</span>
          </div>

          <div className="brand-message">
            <span className="brand-eyebrow">A BETTER WAY TO CONNECT</span>
            <h1>Your conversations deserve a home.</h1>
            <p>
              Create your account and bring your friends,
              conversations and groups together in one place.
            </p>
          </div>

          <div className="brand-footer">
            <span className="online-dot"></span>
            Simple. Personal. Connected.
          </div>
        </div>
        <div className="brand-decoration brand-decoration-one"></div>
        <div className="brand-decoration brand-decoration-two"></div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-wrapper">
          <div className="mobile-brand">
            <span className="brand-logo-icon">C</span>
            <span>chatbox</span>
          </div>

          <div className="auth-heading">
            <span className="auth-kicker">GET STARTED</span>
            <h2>Create your account</h2>
            <p>Join Chatbox and start connecting with people.</p>
          </div>

          <form className="modern-auth-form" onSubmit={handleRegister}>
            <div className="form-field">
              <label htmlFor="register-username">Username</label>
              <div className="input-shell">
                <span className="input-icon">♙</span>
                <input
                  id="register-username"
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="register-email">Email address</label>
              <div className="input-shell">
                <span className="input-icon">✉</span>
                <input
                  id="register-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="register-password">Password</label>
              <div className="input-shell">
                <span className="input-icon">⌑</span>
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password (minimum 8 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              className="auth-primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-divider">
            <span></span>
            <p>ALREADY A MEMBER?</p>
            <span></span>
          </div>

          <button
            className="auth-secondary-button"
            type="button"
            onClick={() => setPage("login")}
          >
            Back to sign in
          </button>

          <p className="auth-bottom-note">
            Your account helps you stay connected with your people.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;
