import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../context/client/AuthContext';
import socket, { connectWithToken } from '../services/client/socket';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);

  const { token } = useAuth(); // assuming you have an AuthContext

  useEffect(() => {
    console.log('SocketProvider: token from useAuth:', token);
    socket.disconnect(); // Always disconnect before attempting to connect
    if (token) {
      connectWithToken(token);
      socket.on('connect', () => setIsConnected(true));
      socket.on('disconnect', () => setIsConnected(false));
    } else {
      console.warn('SocketProvider: No token, not connecting socket');
    }
    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.disconnect();
    };
  }, [token]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
