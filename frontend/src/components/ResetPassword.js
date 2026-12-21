
import React, { useState } from "react";
import axios from "axios";

function ResetPassword({ token, setPage }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Checks the new password and sends it to the backend
  async function handleResetPassword(e) {
    e.preventDefault();

    if (loading) return;

    if (password.length < 8) {
      alert("Password must contain at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      // Updates the password using the reset token
      const res = await axios.post(
        "https://chatbox-b45m.onrender.com/api/auth/reset-password",
        { token, password }
      );

      alert(res.data.message || "Password reset successful");

      // Removes the reset token from the browser URL
      window.history.replaceState({}, document.title, "/");
      setPage("login");
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Password reset failed");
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
            <span className="brand-eyebrow">ACCOUNT SECURITY</span>
            <h1>A fresh start for your conversations.</h1>
            <p>
              Create a new password to keep your
              Chatbox account secure.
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
            <span className="auth-kicker">NEW PASSWORD</span>
            <h2>Create new password</h2>
            <p>Enter and confirm your new password below.</p>
          </div>

          <form className="modern-auth-form" onSubmit={handleResetPassword}>
            <div className="form-field">
              <label htmlFor="new-password">New password</label>
              <div className="input-shell">
                <span className="input-icon">⌑</span>
                <input
                  id="new-password"
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="confirm-password">Confirm password</label>
              <div className="input-shell">
                <span className="input-icon">⌑</span>
                <input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <button
              className="auth-primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset password"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <button
            className="auth-secondary-button"
            type="button"
            onClick={() => {
              // Clears the reset token before returning to login
              window.history.replaceState({}, document.title, "/");
              setPage("login");
            }}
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

export default ResetPassword;
