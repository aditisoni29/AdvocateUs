// src/services/api/socket.js

import { io } from "socket.io-client";

// Change this URL if your backend is deployed
const SOCKET_URL = "http://localhost:5001";

// Create the socket instance
const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  autoConnect: false,         // Manual connect to control timing
  withCredentials: true,  
  // query: { token }    // Required if you're using cookies/sessions
});

console.trace('Socket instance created, autoConnect:', socket.io.opts.autoConnect);

// Optional: Add listeners to confirm state globally (for debugging)
socket.on("connect", () => {
  console.log("✅ Socket connected:", socket.id);
});

socket.on("disconnect", (reason) => {
  console.warn("🔌 Socket disconnected:", reason);
});

socket.on("connect_error", (err) => {
  console.error("❌ Socket connection error:", err.message);
});

export function connectWithToken(token) {
  console.log("connectWithToken called with token:", token, typeof token);
  if (!token) {
    console.warn("connectWithToken: No token provided, aborting socket connection.");
    return;
  }
  if (socket.connected) {
    console.log("Disconnecting before reconnect...");
    socket.disconnect();
  }
  // Set the query property here, right before connecting
  socket.io.opts.query = { token };
  socket.connect();
}

export default socket;
