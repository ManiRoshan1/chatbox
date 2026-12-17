
import React, { useState } from "react";
import axios from "axios";

function Login({ setPage, login }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    if (loading) return;
    setLoading(true);

    try {
      const res = await axios.post(
        "https://chatbox-b45m.onrender.com/api/auth/login",
        { email, password }
      );

      alert("Login Successful");
      login(res.data);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Login Failed");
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
            <span className="brand-eyebrow">YOUR SPACE. YOUR PEOPLE.</span>
            <h1>Conversations that bring people closer.</h1>
            <p>
              Connect with your friends, share moments and
              stay in touch through simple, real-time messaging.
            </p>
          </div>

          <div className="brand-footer">
            <span className="online-dot"></span>
            Your conversations, all in one place.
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
            <span className="auth-kicker">WELCOME BACK</span>
            <h2>Sign in to Chatbox</h2>
            <p>Enter your details to continue your conversations.</p>
          </div>

          <form className="modern-auth-form" onSubmit={handleLogin}>
            <div className="form-field">
              <label htmlFor="login-email">Email address</label>
              <div className="input-shell">
                <span className="input-icon">✉</span>
                <input
                  id="login-email"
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
              <label htmlFor="login-password">Password</label>
              <div className="input-shell">
                <span className="input-icon">⌑</span>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-divider">
            <span></span>
            <p>NEW TO CHATBOX?</p>
            <span></span>
          </div>

          <button
            className="auth-secondary-button"
            type="button"
            onClick={() => setPage("register")}
          >
            Create an account
          </button>

          <p className="auth-bottom-note">
            By continuing, you agree to use Chatbox responsibly.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
