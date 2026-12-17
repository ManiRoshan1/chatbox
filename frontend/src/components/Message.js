
import React from "react";

function Message({ message, userId }) {
  const senderId =
    message.senderId?._id || message.senderId;

  const isMine = String(senderId) === String(userId);

  // Format message timestamp
  function formatTime(date) {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  // Display only status supplied by backend
  function getMessageStatus() {
    if (message.status === "read") return "✓✓ Read";
    if (message.status === "delivered") return "✓✓ Delivered";
    if (message.status === "sent") return "✓ Sent";

    return "";
  }

  return (
    <div
      className={`message-row ${
        isMine ? "message-row-mine" : "message-row-other"
      }`}
    >
      <div className={isMine ? "my-message" : "other-message"}>

        {!isMine && message.senderId?.username && (
          <small className="message-sender">
            {message.senderId.username}
          </small>
        )}

        <p>{message.content}</p>

        <div className="message-meta">
          <span className="message-time">
            {formatTime(message.createdAt)}
          </span>

          {isMine && (
            <span className={`message-status ${
              message.status === "read"
                ? "status-read"
                : ""
            }`}>
              {getMessageStatus()}
            </span>
          )}
        </div>

      </div>
    </div>
  );
}

export default Message;
