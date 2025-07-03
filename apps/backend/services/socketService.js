import { Server } from "socket.io";
import Message from "../models/Message.js";

export const setupSocketServer = (server) => {
  const io = new Server(server, { cors: { origin: "*" } });

  io.on("connection", (socket) => {
    console.log(`🔗 User connected: ${socket.id}`);

    // Listen for incoming messages
    socket.on("sendMessage", async (messageData) => {
      const message = await Message.create(messageData);
      io.to(messageData.receiver).emit("receiveMessage", message); // Send to recipient
    });

    // Handle user disconnect
    socket.on("disconnect", () => {
      console.log(`❌ User disconnected: ${socket.id}`);
    });
  });
};