
import React, { useState } from "react";

function ChatList({
  users,
  groups,
  selectUser,
  selectGroup,
  selected,
  currentUser
}) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const filteredUsers = users
    .filter(u => String(u._id) !== String(currentUser))
    .filter(u =>
      u.username.toLowerCase().includes(search.toLowerCase())
    );

  const filteredGroups = groups.filter(g =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="conversation-panel">
      <div className="conversation-heading">
        <div>
          <span className="section-eyebrow">YOUR CONNECTIONS</span>
          <h2>Messages</h2>
        </div>
        <span className="conversation-count">
          {filteredUsers.length + filteredGroups.length}
        </span>
      </div>

      <div className="chat-search">
        <span>⌕</span>
        <input
          type="text"
          placeholder="Search conversations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          aria-label="Search conversations"
        />
        {search && (
          <button type="button" onClick={() => setSearch("")}>
            ×
          </button>
        )}
      </div>

      <div className="conversation-tabs">
        {[
          { id: "all", label: "All" },
          { id: "private", label: "People" },
          { id: "group", label: "Groups" }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            className={activeTab === tab.id ? "active" : ""}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="conversation-list">
        {(activeTab === "all" || activeTab === "private") && (
          <>
            <div className="list-section-label">PRIVATE CHATS</div>

            {filteredUsers.map(user => (
              <button
                type="button"
                key={user._id}
                className={`conversation-item ${
                  selected?.type === "private" &&
                  String(selected?._id) === String(user._id)
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  selectUser({ ...user, type: "private" })
                }
              >
                <div className="conversation-avatar">
                  {user.username.charAt(0).toUpperCase()}
                  <span
                    className={`presence-dot ${
                      user.isOnline ? "online" : "offline"
                    }`}
                  />
                </div>

                <div className="conversation-details">
                  <strong>{user.username}</strong>
                  <small>
                    {user.isOnline ? "Online" : "Offline"}
                  </small>
                </div>

                {selected?.type === "private" &&
                  String(selected?._id) === String(user._id) && (
                    <span className="selected-indicator">●</span>
                  )}
              </button>
            ))}

            {filteredUsers.length === 0 && (
              <p className="empty-list">
                No matching people found.
              </p>
            )}
          </>
        )}

        {(activeTab === "all" || activeTab === "group") && (
          <>
            <div className="list-section-label group-label">
              GROUP CONVERSATIONS
            </div>

            {filteredGroups.map(group => (
              <button
                type="button"
                key={group._id}
                className={`conversation-item ${
                  selected?.type === "group" &&
                  String(selected?._id) === String(group._id)
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  selectGroup({ ...group, type: "group" })
                }
              >
                <div className="conversation-avatar group-avatar">
                  ♧
                </div>

                <div className="conversation-details">
                  <strong>{group.name}</strong>
                  <small>Group conversation</small>
                </div>
              </button>
            ))}

            {filteredGroups.length === 0 && (
              <p className="empty-list">
                No matching groups found.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ChatList;
