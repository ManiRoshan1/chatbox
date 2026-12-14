
import React from "react";

function Message({ message, userId }) {
  const senderId =
    message.senderId?._id || message.senderId;

  const isMine = String(senderId) === String(userId);

  return (
    <div className={isMine ? "my-message" : "other-message"}>
      <p>{message.content}</p>

      {isMine && <small>✓ Sent</small>}
    </div>
  );
}

export default Message;
