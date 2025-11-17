import User from "../models/user.model.js";
import Message from "../models/message.model.js";

import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, io } from "../lib/socket.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;
    const filteredUsers = await User.find({ _id: { $ne: loggedInUserId } }).select("-password");

    res.status(200).json(filteredUsers);
  } catch (error) {
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    });

    res.status(200).json(messages);
  } catch (error) {
    console.log("Error in getMessages controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    let imageUrl;
    if (image) {
      const isDataUrl = /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(image);
      const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

      if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
        imageUrl = image; // fallback: store base64 directly
      } else if (isDataUrl) {
        try {
          const uploadResponse = await cloudinary.uploader.upload(image, {
            resource_type: "image",
            folder: "chat-app/messages",
          });
          imageUrl = uploadResponse.secure_url;
        } catch (e) {
          imageUrl = image; // fallback on upload failure
        }
      } else {
        imageUrl = image; // fallback if not a data URL
      }
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
    });

    await newMessage.save();

    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.log("Error in sendMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const markMessagesSeen = async (req, res) => {
  try {
    const otherUserId = req.params.id;
    const me = req.user._id;

    const result = await Message.updateMany(
      { senderId: otherUserId, receiverId: me, seen: { $ne: true } },
      { $set: { seen: true, seenAt: new Date() } }
    );

    // Notify sender that their messages were seen
    const senderSocketId = getReceiverSocketId(otherUserId);
    if (senderSocketId) {
      io.to(senderSocketId).emit("messagesSeen", { by: String(me), for: String(otherUserId) });
    }

    res.json({ updated: result.modifiedCount });
  } catch (error) {
    console.log("Error in markMessagesSeen controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

