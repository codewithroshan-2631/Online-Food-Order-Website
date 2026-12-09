import { io } from 'socket.io-client';
import { getToken } from './api';

let socket = null;
let usedToken = null;

export function getSocket() {
  const token = getToken();
  if (!token) return null;
  if (!socket || usedToken !== token) {
    if (socket) socket.disconnect();
    usedToken = token;
    socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', { auth: { token }, transports: ['websocket', 'polling'] });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) socket.disconnect();
  socket = null;
  usedToken = null;
}
