const { Server } = require('socket.io');
const User = require('./models/User');

function initSocket(server) {
  const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST', 'PATCH'] },
  });

  const onlineUsers = new Set();

  io.on('connection', (socket) => {
    // Client should emit 'setup' with user info after HTTP auth
    socket.on('setup', async (user) => {
      if (!user || !user._id) return;
      socket.join(`user_${user._id}`);
      onlineUsers.add(String(user._id));
      await User.findByIdAndUpdate(user._id, { isOnline: true });
      io.emit('online users', Array.from(onlineUsers));
      socket.emit('connected');
    });

    socket.on('join chat', (chatId) => {
      socket.join(`chat_${chatId}`);
    });

    socket.on('typing', (chatId) => {
      socket.to(`chat_${chatId}`).emit('typing', chatId);
    });
    socket.on('stop typing', (chatId) => {
      socket.to(`chat_${chatId}`).emit('stop typing', chatId);
    });

    socket.on('message send', (message) => {
      if (!message || !message.chat) return;
      io.to(`chat_${message.chat}`).emit('message received', message);
    });

    socket.on('disconnecting', async () => {
      // Resolve userId from rooms like user_<id>
      const userRoom = Array.from(socket.rooms).find((r) => r.startsWith('user_'));
      const userId = userRoom ? userRoom.replace('user_', '') : null;
      if (userId) {
        onlineUsers.delete(String(userId));
        await User.findByIdAndUpdate(userId, { isOnline: false });
      }
      io.emit('online users', Array.from(onlineUsers));
    });
  });

  return io;
}

module.exports = { initSocket };