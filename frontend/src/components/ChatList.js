import React from "react";
function ChatList({ users, selectUser, selected }) {
  return (
    <div className="user-list">
      <h3>Users</h3>
      {users.map(user => (
        <div
          className={
            selected?._id === user._id
              ? "user active"
              : "user"
          }
          key={user._id}
          onClick={() => selectUser(user)}
        >
          <strong>{user.username}</strong>

          <small>
            {user.isOnline ? " Online" : " Offline"}
          </small>
        </div>
      ))}
    </div>
  );
}
export default ChatList;