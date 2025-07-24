import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../context/client/AuthContext';
import { connectWithToken } from '../services/client/socket'; // fix path if needed

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { token, loading } = useAuth(); // ✅ from AuthContext
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (loading) return;        // ✅ Wait for auth to finish
    if (!token) {
      console.warn("⛔ No token after auth, skipping socket connection");
      return;
    }

    const newSocket = connectWithToken(token); // ✅ connect using token
    if (!newSocket) return;

    setSocket(newSocket);

    const handleConnect = () => {
      console.log("✅ Socket connected:", newSocket.id);
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      console.warn("⚠️ Socket disconnected");
      setIsConnected(false);
    };

    newSocket.on("connect", handleConnect);
    newSocket.on("disconnect", handleDisconnect);

    return () => {
      newSocket.off("connect", handleConnect);
      newSocket.off("disconnect", handleDisconnect);
      newSocket.disconnect();
    };
  }, [token, loading]); // ✅ react to token and loading

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
