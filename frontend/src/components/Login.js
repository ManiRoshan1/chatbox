import React, { useState } from "react";
import axios from "axios";
function Login({ setPage, login }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  async function handleLogin(e) {
    e.preventDefault();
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
    }
  }
  return (
    <div className="auth">
      <h2>Chatbox Login</h2>
      <form onSubmit={handleLogin}>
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
        <button type="submit">Login</button>
      </form>
      <p>New user?</p>
      <button onClick={() => setPage("register")}>
        Register
      </button>
    </div>
  );
}
export default Login;