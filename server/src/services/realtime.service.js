import { Server } from 'socket.io';

let io = null;

/**
 * Initialize Socket.IO server. Call this once with the HTTP server instance.
 * @param {import('http').Server} server
 */
export function init(server) {
  if (io) return io;
  io = new Server(server, {
    cors: { origin: true, credentials: true }
  });

  io.on('connection', (socket) => {
    socket.on('auth', (userId) => {
      if (!userId) return;
      socket.join(`user:${userId}`);
    });

    socket.on('disconnect', () => {
      // noop for now
    });
  });

  return io;
}

/**
 * Emit an event to a specific user room.
 * @param {string} userId
 * @param {string} event
 * @param {any} payload
 */
export function emitToUser(userId, event, payload) {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, payload);
}
