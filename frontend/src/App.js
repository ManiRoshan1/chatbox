
import React, { useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import Chat from "./components/Chat";
import "./App.css";

function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");

  function login(data) {
    setUser(data.user);
    setToken(data.token);
    setPage("chat");
  }

  function logout() {
    setUser(null);
    setToken("");
    setPage("login");
  }

  if (page === "login") {
    return <Login setPage={setPage} login={login} />;
  }

  if (page === "register") {
    return <Register setPage={setPage} />;
  }

  if (!user || !token) {
    return <Login setPage={setPage} login={login} />;
  }

  return (
    <Chat
      user={user}
      token={token}
      logout={logout}
    />
  );
}

export default App;
