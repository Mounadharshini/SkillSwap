const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');

const connectedUsers = new Map();

const socketHandler = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    connectedUsers.set(userId, socket.id);
    await User.findByIdAndUpdate(userId, { isOnline: true });
    io.emit('user:online', { userId });
    socket.join(userId);
    console.log(`✅ User connected: ${socket.user.name} (${socket.id})`);

    socket.on('chat:join', (matchId) => socket.join(`match:${matchId}`));

    socket.on('chat:message', async (data) => {
      try {
        const { matchId, receiverId, content, type } = data;
        const message = await Message.create({
          match: matchId, sender: socket.user._id,
          receiver: receiverId, content, type: type || 'text',
        });
        await message.populate('sender', 'name avatar');
        await message.populate('receiver', 'name avatar');
        io.to(`match:${matchId}`).emit('chat:message', message);
        const receiverSocketId = connectedUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverId).emit('chat:notification', {
            from: socket.user.name, matchId, preview: content.substring(0, 50),
          });
        }
      } catch (err) {
        socket.emit('chat:error', { message: 'Failed to send message' });
      }
    });

    socket.on('chat:typing', ({ matchId, isTyping }) => {
      socket.to(`match:${matchId}`).emit('chat:typing', {
        userId, name: socket.user.name, isTyping,
      });
    });

    socket.on('session:scheduled', ({ targetUserId, sessionData }) => {
      io.to(targetUserId).emit('session:new', { from: socket.user.name, session: sessionData });
    });

    socket.on('disconnect', async () => {
      connectedUsers.delete(userId);
      await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen: new Date() });
      io.emit('user:offline', { userId });
      console.log(`❌ User disconnected: ${socket.user.name}`);
    });
  });
};

module.exports = socketHandler;