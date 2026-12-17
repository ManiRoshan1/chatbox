
const Message = require("../models/Message");
//const Message = require(".../models/Message");
const User = require("../models/User");
const Group = require("../models/Group");

const onlineUsers = new Map();
function socketHandler(io) {
  io.on("connection", async (socket) => {
    const userId = socket.userId;
    console.log("User connected:", userId);
    // PErsonal room
    socket.join(userId);
    // online status
    onlineUsers.set(userId, (onlineUsers.get(userId) || 0) + 1);
    await User.findByIdAndUpdate(userId, { isOnline: true });
    io.emit("userOnline", { userId });
    // JOIN GROUP
    socket.on("joinRoom", async (data) => {
      try{
        console.log("Received joinRoom data:",data);
        const roomId = typeof data === "object" && data !== null ? data.roomId : data;
        console.log("Received roomId:",roomId);

        if (!roomId) {
          return socket.emit("errorMessage", "Group ID required");
        }

        const group = await Group.findOne({ _id: roomId, members: userId });
        if (!group) {
          return socket.emit("errorMessage", "Group not found");
        }
        socket.join(group._id.toString());
        socket.emit("joinedRoom", group._id.toString());
        console.log("Joined group:",group._id);
      }catch(error){
        console.log("Join Room Error:",error.message);
        socket.emit("errorMessage",error.message);
      }
    });

    // TYPING INDICATOR
    socket.on("typing", async (data) => {
      try {
        const { chatType, receiverId, roomId, username } = data;

        if (chatType === "private") {
          if (!receiverId) return;

          const receiver = await User.findById(receiverId);
          if (!receiver) return;

          socket.to(receiverId.toString()).emit("userTyping", {
            userId,
            username,
            chatType: "private"
          });
        }

        else if (chatType === "group") {
          if (!roomId) return;

          const group = await Group.findOne({
            _id: roomId,
            members: userId
          });

          if (!group) return;

          socket.to(group._id.toString()).emit("userTyping", {
            userId,
            username,
            chatType: "group",
            roomId: group._id.toString()
          });
        }

      } catch (error) {
        console.log("Typing Error:", error.message);
      }
    });

    // STOP TYPING INDICATOR
    socket.on("stopTyping", async (data) => {
      try {
        const { chatType, receiverId, roomId } = data;

        if (chatType === "private") {
          if (!receiverId) return;

          socket.to(receiverId.toString()).emit("userStoppedTyping", {
            userId,
            chatType: "private"
          });
        }

        else if (chatType === "group") {
          if (!roomId) return;

          const group = await Group.findOne({
            _id: roomId,
            members: userId
          });

          if (!group) return;

          socket.to(group._id.toString()).emit("userStoppedTyping", {
            userId,
            chatType: "group",
            roomId: group._id.toString()
          });
        }

      } catch (error) {
        console.log("Stop Typing Error:", error.message);
      }
    });

    // SEND MESSAGE
    socket.on("sendMessage", async (data) => {
      try {
        const { chatType, receiverId, roomId, content } = data;
        if (!content || !content.trim()) return;
        const messageData = {
          senderId: userId,
          content: content.trim(),
          chatType
        };
        // private chat
        if (chatType === "private") {
          const receiver = await User.findById(receiverId);
          if (!receiver) return;
          messageData.receiverId = receiverId;
        }
        // group chat
        else if (chatType === "group") {
          const groupId = typeof roomId === "object" && roomId !== null ? roomId.roomId : roomId;
          if (!groupId) {
            return socket.emit("errorMessage", "Group ID required");
          }
          const group = await Group.findOne({ _id: groupId, members: userId });
          if (!group) {
            return socket.emit("errorMessage", "Group not found or not a member");
          }
          messageData.groupId = group._id;
          socket.join(group._id.toString());
        } else {
          return;
        }
        const message = await Message.create(messageData);
        console.log("Message saved:",message._id,message.chatType);
        if (chatType === "private") {
          io.to(receiverId).emit("receiveMessage", message);
          socket.emit("receiveMessage", message);
        } else {
          io.to(messageData.groupId.toString()).emit("receiveMessage", message);
        }
      } catch (error) {
        console.log("Message Error:", error.message);
        socket.emit("errorMessage",error.message);
      }
    });
    // MESSAGE DELIVERED
    socket.on("acknowledgeMessage", async (messageId) => {
      try {
        const message = await Message.findById(messageId);
        if (!message) return;
        if (message.chatType === "private") {
          if (message.receiverId.toString() !== userId) return;
          message.status = "delivered";
        } else {
          const group = await Group.findOne({ _id: message.groupId, members: userId });
          if (!group) return;
          const alreadyDelivered = message.deliveredTo.some(
            id => id.toString() === userId
          );
          if (!alreadyDelivered) {
            message.deliveredTo.push(userId);
          }
        }
        await message.save();
        io.to(message.senderId.toString()).emit("messageDelivered", message);
      } catch (error) {
        console.log("Delivery Error:", error.message);
      }
    });

    // reading message(private)
    socket.on("markRead", async (messageId) => {
      try {
        const message=await Message.findById(messageId);
        if (!message||message.chatType!=="private") return;
        if (message.receiverId.toString()!==userId) return;
        message.status="read";
        await message.save();
        io.to(message.senderId.toString()).emit("messageRead", { messageId });
      } catch (error) {
        console.log("Read Error:", error.message);
      }
    });
    // disconnect
    socket.on("disconnect", async () => {
      const count = (onlineUsers.get(userId) || 1) - 1;
      if (count <= 0) {
        onlineUsers.delete(userId);
        const lastSeen = new Date();
        await User.findByIdAndUpdate(userId, {
          isOnline: false,
          lastSeen
        });
        io.emit("userOffline", { userId, lastSeen });
      } else {
        onlineUsers.set(userId, count);
      }
      console.log("User disconnected:", userId);
    });
  });
}
module.exports = socketHandler;
