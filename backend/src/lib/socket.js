import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [process.env.FRONTEND_URL || "http://localhost:5173"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

export function getReceiverSocketId(userId) {
  return userSocketMap[userId];
}

// used to store online users
const userSocketMap = {}; // {userId: socketId}

io.on("connection", (socket) => {
  console.log("A user connected", socket.id);

  const userId = socket.handshake.query.userId;
  if (userId) userSocketMap[userId] = socket.id;

  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // Typing indicators
  socket.on("typing", ({ to }) => {
    const toSocket = userSocketMap[to];
    if (toSocket) io.to(toSocket).emit("typing", { from: userId });
  });
  socket.on("stopTyping", ({ to }) => {
    const toSocket = userSocketMap[to];
    if (toSocket) io.to(toSocket).emit("stopTyping", { from: userId });
  });

  // Minimal game room events
  socket.on("game:join", ({ roomId }) => {
    socket.join(roomId);
    io.to(roomId).emit("game:state", { roomId, type: "join", by: userId });
  });
  socket.on("game:move", ({ roomId, payload }) => {
    socket.to(roomId).emit("game:state", { roomId, type: "move", by: userId, payload });
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { io, app, server };
