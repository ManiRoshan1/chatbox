
import React,{useState} from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import Chat from "./components/Chat";
import "./App.css";

function App(){
  const [page,setPage]=useState("login");
  const [user,setUser]=useState(null);
  const [token,setToken]=useState("");

  const resetToken=new URLSearchParams(window.location.search).get("token");

  function login(data){
    setUser(data.user);
    setToken(data.token);
    setPage("chat");
  }

  function logout(){
    setUser(null);
    setToken("");
    setPage("login");
  }

  if(resetToken){
    return <ResetPassword token={resetToken} setPage={setPage}/>;
  }

  if(page==="login"){
    return <Login setPage={setPage} login={login}/>;
  }

  if(page==="register"){
    return <Register setPage={setPage}/>;
  }

  if(page==="forgot"){
    return <ForgotPassword setPage={setPage}/>;
  }

  if(!user||!token){
    return <Login setPage={setPage} login={login}/>;
  }

  return <Chat user={user} token={token} logout={logout}/>;
}

export default App;
