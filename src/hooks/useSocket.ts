"use client";

import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";
import {
  connectSocket,
  getSocket,
} from "@/services/socket";

export function useSocket(): Socket | null {
  const [socket, setSocket] = useState<Socket | null>(
    () => getSocket()
  );

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    const s = connectSocket(token);

    if (!s) return;

    const handleConnect = () => {
      setSocket(s);
    };

    const handleDisconnect = () => {
      setSocket(null);
    };

    s.on("connect", handleConnect);
    s.on("disconnect", handleDisconnect);

    return () => {
      s.off("connect", handleConnect);
      s.off("disconnect", handleDisconnect);
    };
  }, []);

  return socket;
}
