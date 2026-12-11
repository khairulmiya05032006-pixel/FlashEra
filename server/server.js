const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const env = require('./config/environment');
const connectDB = require('./config/database');

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.CLIENT_URL,
    credentials: true,
  },
});

// Middleware to authenticate socket connections via session ID would normally go here if sharing the session store.
// For this MVP we will expect the client to send their user profile upon joining the room.

app.set('io', io);

io.on('connection', (socket) => {
  
  socket.on('register-user', (userId) => {
    if (userId) {
      socket.join(`user_${userId}`);
    }
  });

  socket.on('join-room', (roomId, userProfile) => {
    // 4-6 Participant Limit Logic
    const room = io.sockets.adapter.rooms.get(roomId);
    if (room && room.size >= 6) {
      socket.emit('room-full');
      return;
    }

    socket.join(roomId);
    socket.roomId = roomId; // store on socket for disconnect
    socket.userProfile = userProfile;

    // Notify others in room
    socket.to(roomId).emit('participant-joined', socket.id, userProfile);

    // Send existing participants to the new user
    if (room) {
      const participants = [];
      room.forEach(id => {
        if (id !== socket.id) {
          const participantSocket = io.sockets.sockets.get(id);
          participants.push({
            id,
            userProfile: participantSocket ? participantSocket.userProfile : null
          });
        }
      });
      socket.emit('room-participants', participants);
    }
  });

  socket.on('offer', (targetId, offer) => {
    socket.to(targetId).emit('offer', socket.id, offer);
  });

  socket.on('answer', (targetId, answer) => {
    socket.to(targetId).emit('answer', socket.id, answer);
  });

  socket.on('ice-candidate', (targetId, candidate) => {
    socket.to(targetId).emit('ice-candidate', socket.id, candidate);
  });

  socket.on('chat-message', (roomId, message) => {
    // Broadcast to everyone in the room including sender
    io.to(roomId).emit('chat-message', socket.id, message);
  });

  socket.on('screen-share-state', (roomId, isSharing) => {
    socket.to(roomId).emit('screen-share-state', socket.id, isSharing);
  });

  socket.on('leave-room', () => {
    if (socket.roomId) {
      socket.to(socket.roomId).emit('participant-left', socket.id);
      socket.leave(socket.roomId);
      socket.roomId = null;
    }
  });

  socket.on('disconnect', () => {
    if (socket.roomId) {
      socket.to(socket.roomId).emit('participant-left', socket.id);
    }
  });
});

const startServer = async () => {
  await connectDB();
  
  server.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
};

startServer();
