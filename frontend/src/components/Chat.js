
import React, { useEffect, useState } from "react";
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

  // Socket errors
  useEffect(() => {
    function showError(data) {
      alert(data.message || "Something went wrong");
    }

    socket.on("errorMessage", showError);

    return () => socket.off("errorMessage", showError);
  }, [socket]);

  // Send private or group message
  function sendMessage(e) {
    e.preventDefault();

    if (!text.trim() || !selected) return;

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
    <div className="chat-container">
      <div className="sidebar">
        <h2>CHAT BOX</h2>
        <p>WELCOME, {user.username}</p>
        <button onClick={logout}>Logout</button>

        <ChatList
          users={users}
          groups={groups}
          selectUser={setSelected}
          selectGroup={setSelected}
          selected={selected}
          currentUser={user.id}
        />

        <hr />

        <h3>Create Group</h3>

        <form onSubmit={createGroup}>
          <input
            type="text"
            placeholder="Group name"
            value={groupName}
            onChange={e => setGroupName(e.target.value)}
          />

          <p>Select members:</p>

          {users
            .filter(u => String(u._id) !== String(user.id))
            .map(u => (
              <label key={u._id} style={{ display: "block" }}>
                <input
                  type="checkbox"
                  checked={memberIds.includes(u._id)}
                  onChange={() => toggleMember(u._id)}
                />
                {u.username}
              </label>
            ))}

          <button type="submit">Create Group</button>
        </form>
      </div>

      <div className="chat-area">
        <h2>
          {selected
            ? selected.type === "group"
              ? `👥 ${selected.name}`
              : selected.username
            : "Select a user or group"}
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
              placeholder="Enter message..."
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
