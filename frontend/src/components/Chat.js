import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import ChatList from "./ChatList";
import Message from "./Message";
function Chat({ user, token, logout }) {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [socket] = useState(() =>
    io("https://chatbox-b45m.onrender.com", {
      transports: ["websocket"]
    }, {
      auth: { token }
    })
  );
  // Load users
  useEffect(() => {
    axios.get("https://chatbox-b45m.onrender.com/api/users", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(res => setUsers(res.data))
    .catch(err => console.log(err));
    return () => socket.disconnect();
  }, [token, socket]);
  // Load chat history
  useEffect(() => {
    if (!selected) return;
    setMessages([]);
    axios.get(
      `https://chatbox-b45m.onrender.com/api/messages/${selected._id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )
    .then(res => setMessages(res.data))
    .catch(err => console.log(err));
  }, [selected, token]);
  // Receive messages
  useEffect(() => {
    function receiveMessage(message) {
      const senderId =
        message.senderId?._id || message.senderId;
      const receiverId =
        message.receiverId?._id || message.receiverId;
      if (
        String(senderId) === String(selected?._id) ||
        String(receiverId) === String(selected?._id)
      ) {
        setMessages(old => [...old, message]);
      }
    }
    socket.on("receiveMessage", receiveMessage);
    return () => {
      socket.off("receiveMessage", receiveMessage);
    };
  }, [socket, selected]);
  // Online and offline status
  useEffect(() => {
    function updateOnline(userId) {
      setUsers(old =>
        old.map(u =>
          String(u._id) === String(userId)
            ? { ...u, isOnline: true }
            : u
        )
      );
    }
    function updateOffline(userId) {
      setUsers(old =>
        old.map(u =>
          String(u._id) === String(userId)
            ? { ...u, isOnline: false }
            : u
        )
      );
    }
    socket.on("userOnline", updateOnline);
    socket.on("userOffline", updateOffline);
    return () => {
      socket.off("userOnline", updateOnline);
      socket.off("userOffline", updateOffline);
    };
  }, [socket]);
  // Send message
  function sendMessage(e) {
    e.preventDefault();
    if (!text.trim() || !selected) return;
    socket.emit("sendMessage", {
      chatType: "private",
      receiverId: selected._id,
      content: text
    });
    setText("");
  }
  return (
    <div className="chat-container">
      <div className="sidebar">
        <h2>CHAT BOX</h2>
        <p>WELCOME, {user.username}</p>
        <button onClick={logout}>Logout</button>
        <ChatList
          users={users.filter(u => String(u._id) !== String(user.id))}
          selectUser={setSelected}
          selected={selected}
        />
      </div>
      <div className="chat-area">
        <h2>
          {selected
            ? selected.username
            : "Select a user to chat"}
        </h2>
        <div className="messages">
          {messages.map((msg, index) => (
            <Message
              key={msg._id || index}
              message={msg}
              userId={user.id}
            />
          ))}
        </div>
        {selected && (
          <form className="message-form" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder="Enter message......"
              value={text}
              onChange={e => setText(e.target.value)}
            />
            <button type="submit">Send</button>
          </form>
        )}
      </div>
    </div>
  );
}
export default Chat;
