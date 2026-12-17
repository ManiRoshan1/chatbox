
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import ChatList from "./ChatList";
import Message from "./Message";

const API = "https://chatbox-b45m.onrender.com";

function Chat({ user, token, logout }) {
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const [groupName, setGroupName] = useState("");
  const [memberIds, setMemberIds] = useState([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const typingTimer = useRef(null);

  const [socket] = useState(() =>
    io(API, {
      transports: ["websocket"],
      auth: { token }
    })
  );

  // Load users and groups
  useEffect(() => {
    axios.get(`${API}/api/users`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setUsers(res.data))
      .catch(err => console.log("Users error:", err));

    axios.get(`${API}/api/groups`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setGroups(res.data))
      .catch(err => console.log("Groups error:", err));

    return () => socket.disconnect();
  }, [token, socket]);

  // Clear typing indicator when changing conversations
useEffect(() => {
  setTypingUsers([]);
}, [selected?.type, selected?._id]);

  // Load selected chat history
  useEffect(() => {
    if (!selected) {
      setMessages([]);
      return;
    }

    let active = true;
    setMessages([]);

    const url = selected.type === "group"
      ? `${API}/api/messages/group/${selected._id}`
      : `${API}/api/messages/${selected._id}`;

    axios.get(url, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (active) setMessages(res.data);
      })
      .catch(err => console.log("History error:", err));

    if (selected.type === "group") {
      socket.emit("joinRoom", { roomId: selected._id });
    }

    return () => {
      active = false;
    };
  }, [selected, token, socket]);

  // Receive private and group messages
  useEffect(() => {
    function receiveMessage(message) {
      const senderId = message.senderId?._id || message.senderId;
      const receiverId = message.receiverId?._id || message.receiverId;
      const groupId = message.groupId?._id || message.groupId;

      let belongsToSelectedChat = false;

      if (selected?.type === "private") {
        belongsToSelectedChat =
          (String(senderId) === String(user.id) &&
            String(receiverId) === String(selected._id)) ||
          (String(senderId) === String(selected._id) &&
            String(receiverId) === String(user.id));
      }

      if (selected?.type === "group") {
        belongsToSelectedChat =
          String(groupId) === String(selected._id);
      }

      if (belongsToSelectedChat) {
        setMessages(old => {
          if (old.some(m => String(m._id) === String(message._id))) {
            return old;
          }
          return [...old, message];
        });
      }
    }

    socket.on("receiveMessage", receiveMessage);

    return () => {
      socket.off("receiveMessage", receiveMessage);
    };
  }, [socket, selected, user.id]);

  // Online and offline status
  useEffect(() => {
    function updateOnline(data) {
      const userId = data.userId || data;

      setUsers(old =>
        old.map(u =>
          String(u._id) === String(userId)
            ? { ...u, isOnline: true }
            : u
        )
      );
    }

    function updateOffline(data) {
      const userId = data.userId || data;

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
  // Typing indicator events
useEffect(() => {
  function handleUserTyping(data) {
    const belongsToChat =
      selected?.type === "private"
        ? data.chatType === "private" &&
          String(data.userId) === String(selected._id)
        : selected?.type === "group" &&
          data.chatType === "group" &&
          String(data.roomId) === String(selected._id);

    if (belongsToChat) {
      setTypingUsers(old => {
        const alreadyTyping = old.some(
          item => String(item.userId) === String(data.userId)
        );

        if (alreadyTyping) return old;

        return [
          ...old,
          {
            userId: data.userId,
            username: data.username
          }
        ];
      });
    }
  }

  function handleUserStoppedTyping(data) {
    setTypingUsers(old =>
      old.filter(
        item => String(item.userId) !== String(data.userId)
      )
    );
  }

  socket.on("userTyping", handleUserTyping);
  socket.on("userStoppedTyping", handleUserStoppedTyping);

  return () => {
    socket.off("userTyping", handleUserTyping);
    socket.off("userStoppedTyping", handleUserStoppedTyping);
  };
}, [socket, selected]);

  // Socket errors
  useEffect(() => {
    function showError(data) {
      alert(data.message || "Something went wrong");
    }

    socket.on("errorMessage", showError);

    return () => socket.off("errorMessage", showError);
  }, [socket]);

  // Send private or group message
  function stopTyping() {
  clearTimeout(typingTimer.current);

  if (!selected) return;

  const payload =
    selected.type === "private"
      ? {
          chatType: "private",
          receiverId: selected._id
        }
      : {
          chatType: "group",
          roomId: selected._id
        };

  socket.emit("stopTyping", payload);
}

function handleTyping(value) {
  setText(value);

  if (!selected || !value.trim()) {
    stopTyping();
    return;
  }

  const payload =
    selected.type === "private"
      ? {
          chatType: "private",
          receiverId: selected._id,
          username: user.username
        }
      : {
          chatType: "group",
          roomId: selected._id,
          username: user.username
        };

  socket.emit("typing", payload);

  clearTimeout(typingTimer.current);

  typingTimer.current = setTimeout(() => {
    stopTyping();
  }, 1200);
}
  function sendMessage(e) {
    e.preventDefault();

    if (!text.trim() || !selected) return;
    stopTyping();


    if (selected.type === "private") {
      socket.emit("sendMessage", {
        chatType: "private",
        receiverId: selected._id,
        content: text.trim()
      });
    } else {
      socket.emit("sendMessage", {
        chatType: "group",
        roomId: selected._id,
        content: text.trim()
      });
    }

    setText("");
  }

  // Create group
  async function createGroup(e) {
    e.preventDefault();

    if (!groupName.trim()) {
      alert("Enter a group name");
      return;
    }

    try {
      const res = await axios.post(
        `${API}/api/groups`,
        {
          name: groupName.trim(),
          memberIds
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const newGroup = res.data.group || res.data;

      setGroups(old => [
        ...old.filter(g => String(g._id) !== String(newGroup._id)),
        newGroup
      ]);

      setSelected({ ...newGroup, type: "group" });
      setGroupName("");
      setMemberIds([]);

      alert("Group created successfully");
    } catch (err) {
      console.log("Create group error:", err);
      alert(err.response?.data?.message || "Group creation failed");
    }
  }

  function toggleMember(id) {
    setMemberIds(old =>
      old.includes(id)
        ? old.filter(memberId => memberId !== id)
        : [...old, id]
    );
  }

  
return (
  <div className="messenger-layout">

    {/* LEFT NAVIGATION */}
    <aside className="messenger-sidebar">
      <div className="messenger-brand">
        <div className="messenger-brand-icon">C</div>
        <span>chatbox</span>
      </div>

      
<div className="profile-menu-container">
  <button
    className="sidebar-profile"
    onClick={() => setProfileOpen(!profileOpen)}
    type="button"
  >
    <div className="profile-avatar">
      {user.username.charAt(0).toUpperCase()}
    </div>

    <div className="profile-info">
      <strong>{user.username}</strong>
      <small>Active account</small>
    </div>

    <span className="profile-arrow">
      {profileOpen ? "⌃" : "⌄"}
    </span>
  </button>

  {profileOpen && (
    <div className="profile-dropdown">
      <div className="profile-dropdown-heading">
        Account information
      </div>

      <div className="profile-detail">
        <small>Username</small>
        <strong>{user.username}</strong>
      </div>

      <div className="profile-detail">
        <small>Email</small>
        <strong>{user.email || "Not available"}</strong>
      </div>

      <button
        className="profile-logout"
        onClick={logout}
        type="button"
      >
        ↪ Sign out
      </button>
    </div>
  )}
</div>


      <div className="sidebar-nav-label">WORKSPACE</div>

      <div className="sidebar-nav-item active">
        <span>▣</span>
        Messages
      </div>

      <div className="sidebar-nav-item">
        <span>♧</span>
        Communities
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <span>✦</span>
          <div>
            <strong>Stay connected</strong>
            <small>Your conversations matter.</small>
          </div>
        </div>

        <button className="logout-button" onClick={logout}>
          <span>↪</span>
          Sign out
        </button>
      </div>
    </aside>

    {/* CONVERSATION LIST */}
    <section className="conversation-sidebar">
      <ChatList
        users={users}
        groups={groups}
        selectUser={setSelected}
        selectGroup={setSelected}
        selected={selected}
        currentUser={user.id}
      />

      {/* CREATE GROUP */}
      <details className="create-group-details">
        <summary>
          <span>＋</span>
          Create a new group
        </summary>

        <form className="create-group-form" onSubmit={createGroup}>
          <label htmlFor="group-name">Group name</label>
          <input
            id="group-name"
            type="text"
            placeholder="Enter group name"
            value={groupName}
            onChange={e => setGroupName(e.target.value)}
          />

          <p>Select group members</p>

          <div className="member-selection">
            {users
              .filter(u => String(u._id) !== String(user.id))
              .map(u => (
                <label key={u._id} className="member-option">
                  <input
                    type="checkbox"
                    checked={memberIds.includes(u._id)}
                    onChange={() => toggleMember(u._id)}
                  />
                  <span>{u.username}</span>
                </label>
              ))}
          </div>

          <button type="submit" className="create-group-button">
            Create group
          </button>
        </form>
      </details>
    </section>

    {/* MAIN CHAT WINDOW */}
    <main className="conversation-main">
      {selected ? (
        <>
          <header className="conversation-header">
            <div className="header-contact">
              <div className={`header-avatar ${
                selected.type === "group" ? "group-avatar" : ""
              }`}>
                {selected.type === "group"
                  ? "♧"
                  : selected.username.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2>
                  {selected.type === "group"
                    ? selected.name
                    : selected.username}
                </h2>

                <p>
                  {selected.type === "group"
                    ? "Group conversation"
                    : selected.isOnline
                      ? "Online now"
                      : "Offline"}
                </p>
              </div>
            </div>

            <div className="header-actions">
              <span className="header-status">
                <span className="presence-dot online" />
                Connected
              </span>
            </div>
          </header>

          <div className="conversation-messages">
            <div className="message-date-divider">
              <span>YOUR CONVERSATION</span>
            </div>

            {messages.length === 0 ? (
              <div className="empty-chat">
                <div className="empty-chat-icon">✉</div>
                <h3>Start a conversation</h3>
                <p>
                  Send your first message and start connecting.
                </p>
              </div>
            ) : (
              messages.map((msg, index) => (
                <Message
                  key={msg._id || index}
                  message={msg}
                  userId={user.id}
                />
              ))
            )}
          </div>
          
          {typingUsers.length > 0 && (
  <div className="typing-indicator">
    <span className="typing-dots">
      <i></i>
      <i></i>
      <i></i>
    </span>

    <span>
      {typingUsers.length === 1
        ? `${typingUsers[0].username} is typing...`
        : `${typingUsers.map(u => u.username).join(", ")} are typing...`}
    </span>
  </div>
)}
          <form className="modern-message-form" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder="Write your message here..."
              value={text}
              onChange={e => handleTyping(e.target.value)}
              aria-label="Message"
            />

            <button
              type="submit"
              disabled={!text.trim()}
              aria-label="Send message"
            >
              <span>➤</span>
            </button>
          </form>

          <div className="composer-footer">
            Messages are delivered in real time.
          </div>
        </>
      ) : (
        <div className="welcome-screen">
          <div className="welcome-illustration">
            <span>✉</span>
          </div>

          <span className="welcome-eyebrow">WELCOME TO CHATBOX</span>
          <h1>Your conversations start here.</h1>
          <p>
            Choose a person or group from your conversations
            to start messaging.
          </p>

          <div className="welcome-features">
            <span>✦ Private chats</span>
            <span>♧ Group conversations</span>
            <span>◉ Real-time messaging</span>
          </div>
        </div>
      )}
    </main>
  </div>
);

}

export default Chat;
