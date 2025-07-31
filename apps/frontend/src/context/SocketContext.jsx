import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './client/AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const auth = useAuth();
  const token = auth?.token;

  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

    useEffect(() => {
    if (!token) {
      return;
    }

    const socketUrl = (process.env.REACT_APP_API_URL || 'http://localhost:5001/api').replace('/api', '');
    
    try {
      // Clean up existing socket if any
      if (socketRef.current) {
        socketRef.current.disconnect();
      }

      const newSocket = io(socketUrl, {
        query: { token },
        transports: ['websocket'],
        withCredentials: true,
      });

      socketRef.current = newSocket;

      newSocket.on('connect', () => {
        console.log('✅ Socket connected with ID:', newSocket.id);
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('⚠️ Socket disconnected');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });

      setSocket(newSocket);

      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
        }
      };
    } catch (error) {
      console.error('Error creating socket connection:', error);
    }
  }, [token]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
