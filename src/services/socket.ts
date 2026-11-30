import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;
let socketToken: string | null = null;

export const connectSocket = (token: string): Socket | null => {
  const url = process.env.NEXT_PUBLIC_SOCKET_URL;

  if (!url) {
    socket?.disconnect();
    socket = null;
    socketToken = null;
    return null;
  }

  if (socket && socketToken !== token) {
    socket.disconnect();
    socket = null;
  }

  if (socket) {
    if (!socket.connected) socket.connect();
    return socket;
  }

  socket = io(url, {
    auth: { token },
    reconnection: true,
  });
  socketToken = token;

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
  socketToken = null;
};