
import React, { useState } from "react";
import axios from "axios";

function ForgotPassword({ setPage }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // Sends a password reset request to the backend
  async function handleForgotPassword(e) {
    e.preventDefault();

    if (loading) return;
    setLoading(true);

    try {
      // Sends the registered email to the deployed backend
      const res = await axios.post(
        "https://chatbox-b45m.onrender.com/api/auth/forgot-password",
        { email }
      );

      alert(res.data.message);
      setPage("login");
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Unable to send reset email");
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
            <span className="brand-eyebrow">ACCOUNT RECOVERY</span>
            <h1>Get back to your conversations.</h1>
            <p>
              Reset your password and continue connecting
              with your friends and groups.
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
            <span className="auth-kicker">FORGOT PASSWORD</span>
            <h2>Reset your password</h2>
            <p>Enter your registered email to receive a reset link.</p>
          </div>

          <form className="modern-auth-form" onSubmit={handleForgotPassword}>
            <div className="form-field">
              <label htmlFor="forgot-email">Email address</label>
              <div className="input-shell">
                <span className="input-icon">✉</span>
                <input
                  id="forgot-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              className="auth-primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send reset link"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <button
            className="auth-secondary-button"
            type="button"
            onClick={() => setPage("login")}
          >
            Back to sign in
          </button>

          <p className="auth-bottom-note">
            Your account security matters to us.
          </p>
        </div>
      </section>
    </main>
  );
}

export default ForgotPassword;
