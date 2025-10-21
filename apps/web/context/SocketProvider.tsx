"use client";

import React, { useCallback, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

interface SocketProviderProps {
  children?: React.ReactNode;
}

interface ISocketContext {
  sendMessage: (message: string) => void;
  messages: string[];
}

const SocketContext = React.createContext<ISocketContext | null>(null);

export const useSocket = () => {
  const state = React.useContext(SocketContext);
  if (!state) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return state;
};

export const SocketProvider: React.FC<SocketProviderProps> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<string[]>([]);

  const sendMessage: ISocketContext["sendMessage"] = useCallback(
    (message: string) => {
      if (socket) {
        socket.emit("event:message", { message });
      }
    },
    [socket]
  );

  useEffect(() => {
    const _socket = io("http://localhost:8000");

    _socket.on("connect", () => {
      console.log("Connected to server");
      setSocket(_socket);
    });

    _socket.on("event:message", ({ message }: { message: string }) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      _socket.off("connect");
      _socket.off("event:message");
      _socket.disconnect();
      setSocket(null);
    };
  }, []);

  return (
    <SocketContext.Provider value={{ sendMessage, messages }}>
      {children}
    </SocketContext.Provider>
  );
};
