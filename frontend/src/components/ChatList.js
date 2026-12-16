
import React from "react";

function ChatList({
  users,
  groups,
  selectUser,
  selectGroup,
  selected,
  currentUser
}) {
  return (
    <div className="user-list">
      <h3>Private Chats</h3>

      {users
        .filter(u => String(u._id) !== String(currentUser))
        .map(user => (
          <div
            key={user._id}
            className={
              selected?.type === "private" &&
              selected?._id === user._id
                ? "user active"
                : "user"
            }
            onClick={() =>
              selectUser({ ...user, type: "private" })
            }
          >
            <strong>{user.username}</strong>
            <small>
              {user.isOnline ? "Online" : "Offline"}
            </small>
          </div>
        ))}

      <hr />

      <h3>Groups</h3>

      {groups.map(group => (
        <div
          key={group._id}
          className={
            selected?.type === "group" &&
            selected?._id === group._id
              ? "user active"
              : "user"
          }
          onClick={() =>
            selectGroup({ ...group, type: "group" })
          }
        >
          <strong>👥 {group.name}</strong>
        </div>
      ))}
    </div>
  );
}

export default ChatList;
