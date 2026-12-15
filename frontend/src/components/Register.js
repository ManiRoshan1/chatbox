
import React, { useState } from "react";
import axios from "axios";

function Register({ setPage }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleRegister(e) {
    e.preventDefault();

    try {
      await axios.post(
        "https://chatbox-b45m.onrender.com/api/auth/register",
        { username, email, password }
      );

      alert("Registration Successful");
      setPage("login");

    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Registration Failed");
    }
  }

  return (
    <div className="auth">
      <h2>Create Account</h2>

      <form onSubmit={handleRegister}>
        <input
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />

        <button type="submit">Register</button>
      </form>

      <button onClick={() => setPage("login")}>
        Back to Login
      </button>
    </div>
  );
}

export default Register;
