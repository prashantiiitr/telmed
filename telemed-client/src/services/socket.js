import { io } from 'socket.io-client';

let socket = null;
export function initSocket() {
  if (socket) return socket;
  const token = localStorage.getItem('token');
  socket = io(import.meta.env.VITE_API_BASE || 'http://localhost:4000', {
    auth: { token },
    autoConnect: false,
  });
  socket.connect();
  return socket;
}

export function getSocket() {
  return socket;
}
