import Chat from "../models/chat.model.js";
import Message from "../models/message.model.js";

export const getOrCreateChat = async (req, res) => {
  try {
    const { userId } = req.params;
    const me = req.user._id;

    let chat = await Chat.findOne({ participants: { $all: [me, userId] } });
    if (!chat) {
      chat = await Chat.create({ participants: [me, userId] });
    }
    res.json(chat);
  } catch (e) {
    res.status(500).json({ message: "Failed to get/create chat" });
  }
};

export const listMyChats = async (req, res) => {
  try {
    const me = req.user._id;
    const chats = await Chat.find({ participants: me })
      .sort({ updatedAt: -1 })
      .populate("participants", "fullName email profilePic");
    res.json(chats);
  } catch (e) {
    res.status(500).json({ message: "Failed to list chats" });
  }
};
