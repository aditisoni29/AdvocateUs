// src/services/api/socket.js

import { io } from "socket.io-client";

// Change this URL if your backend is deployed
const SOCKET_URL = "http://localhost:5001";

// Create the socket instance
const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  autoConnect: false,         // Manual connect to control timing
  withCredentials: true,      // Required if you're using cookies/sessions
});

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
  socket.io.opts.auth = { token };
  socket.connect();
}

export default socket;
