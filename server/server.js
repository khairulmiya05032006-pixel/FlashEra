const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const env = require('./config/environment');
const connectDB = require('./config/database');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const sanitizeHtml = require('sanitize-html');
const MeetingMember = require('./models/MeetingMember');
const Meeting = require('./models/Meeting');

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO with CORS settings
const io = new Server(server, {
  cors: {
    origin: env.CLIENT_URL,
    credentials: true,
  },
});

app.set('io', io);

// Session middleware (shared with Express)
const sessionMiddleware = session({
  secret: env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: env.MONGODB_URI, collectionName: 'sessions' }),
  cookie: { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'lax' },
});

// Attach session to each socket
io.use((socket, next) => {
  sessionMiddleware(socket.request, {}, next);
});

// Map userId -> socketId for host controls
const userSocketMap = new Map();
// Reconnection timers per userId
const reconTimers = new Map();

// Helper to fetch MeetingMember document
async function getMember(meetingId, userId) {
  return await MeetingMember.findOne({ meetingId, userId });
}

// Helper to check host or co‑host role
async function isHostOrCoHost(meetingId, userId) {
  const member = await getMember(meetingId, userId);
  return member && (member.role === 'HOST' || member.role === 'CO_HOST');
}

io.on('connection', (socket) => {
  // Authenticate socket – reject if no session userId
  const sessionUserId = socket.request.session?.userId;
  if (!sessionUserId) {
    return socket.disconnect(true);
  }
  socket.userId = sessionUserId;

  // Register user's socket id
  socket.on('register-user', (userId) => {
    if (userId) {
      socket.join(`user_${userId}`);
      socket.userId = userId;
      userSocketMap.set(userId, socket.id);
    }
  });

  // Join meeting room
  socket.on('join-room', async (roomId, profile) => { // roomId is roomCode string
    if (!roomId) {
      socket.emit('meeting-error', 'Room code is required');
      return;
    }

    let meeting = await Meeting.findOne({ roomCode: roomId });
    if (!meeting) {
      try {
        const CalendarEvent = require('./models/CalendarEvent');
        const calEvent = await CalendarEvent.findOne({ meetingLink: { $regex: roomId } });
        meeting = await Meeting.create({
          userId: calEvent?.userId || socket.userId,
          title: calEvent?.title || (profile?.name ? `${profile.name}'s Meeting` : 'Instant Meeting'),
          description: calEvent?.description || '',
          roomCode: roomId,
          status: 'ACTIVE'
        });
      } catch (err) {
        meeting = await Meeting.findOne({ roomCode: roomId });
        if (!meeting) {
          console.error('[Socket join-room Error]:', err.message);
          socket.emit('meeting-error', 'Failed to join meeting room');
          return;
        }
      }
    }
    const meetingId = meeting._id;

    // Clear any pending disconnect timer for this user
    if (reconTimers.has(socket.userId)) {
      clearTimeout(reconTimers.get(socket.userId));
      reconTimers.delete(socket.userId);
    }

    const room = io.sockets.adapter.rooms.get(roomId);
    const MAX_PARTICIPANTS = 6;
    if (room && room.size >= MAX_PARTICIPANTS) {
      socket.emit('room-full');
      return;
    }
    socket.join(roomId);
    socket.roomId = roomId;
    socket.meetingId = meetingId;
    if (profile && profile.name) socket.userName = profile.name;

    // Create or update MeetingMember record
    let member = await MeetingMember.findOne({ meetingId, userId: socket.userId });
    if (!member) {
      member = await MeetingMember.create({ meetingId, userId: socket.userId, role: 'PARTICIPANT', socketId: socket.id });
    } else {
      member.socketId = socket.id;
      member.leftAt = null;
      member.isBlocked = false;
      await member.save();
    }
    const role = member.role;

    // Notify other participants
    socket.to(roomId).emit('participant-joined', socket.id, { userId: socket.userId, name: socket.userName, role });

    // Send existing participants to the newcomer
    const currentRoom = io.sockets.adapter.rooms.get(roomId);
    if (currentRoom) {
      const participants = [];
      currentRoom.forEach((id) => {
        if (id !== socket.id) {
          const s = io.sockets.sockets.get(id);
          participants.push({ id, userId: s ? s.userId : null, name: s ? s.userName : null });
        }
      });
      socket.emit('room-participants', participants);
    }
  });

  // ----- WebRTC Signaling -----
  socket.on('offer', (targetSocketId, offer) => {
    io.to(targetSocketId).emit('offer', socket.id, offer);
  });

  socket.on('answer', (targetSocketId, answer) => {
    io.to(targetSocketId).emit('answer', socket.id, answer);
  });

  socket.on('ice-candidate', (targetSocketId, candidate) => {
    io.to(targetSocketId).emit('ice-candidate', socket.id, candidate);
  });

  socket.on('screen-share-state', (roomId, isSharing) => {
    socket.to(roomId).emit('screen-share-state', socket.id, isSharing);
  });

  socket.on('media-state', (roomId, state) => {
    socket.to(roomId).emit('media-state', socket.id, state);
  });

  // Chat message support (client uses 'chat-message')
  socket.on('chat-message', (roomId, msg) => {
    if (msg && typeof msg.text === 'string') {
      msg.text = sanitizeHtml(msg.text, { allowedTags: [], allowedAttributes: {} });
    }
    // Broadcast only to other participants (sender has optimistic local update)
    socket.to(roomId).emit('chat-message', socket.id, msg);
  });

  // ----- Host‑only controls -----
  socket.on('host-mute-all', async ({ roomId }) => {
    if (!socket.meetingId || !(await isHostOrCoHost(socket.meetingId, socket.userId))) return;
    socket.to(roomId).emit('host-mute-all');
  });

  socket.on('host-remove-participant', async ({ roomId, targetUserId }) => {
    if (!socket.meetingId || !(await isHostOrCoHost(socket.meetingId, socket.userId))) return;
    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      const targetSocket = io.sockets.sockets.get(targetSocketId);
      if (targetSocket) {
        targetSocket.emit('removed-by-host');
        targetSocket.disconnect(true);
      }
    }
    await MeetingMember.updateOne({ meetingId: socket.meetingId, userId: targetUserId }, { isBlocked: true, leftAt: new Date() });
    socket.to(roomId).emit('host-remove-participant', targetUserId);
  });

  socket.on('host-end-meeting', async ({ roomId }) => {
    if (!socket.meetingId || !(await isHostOrCoHost(socket.meetingId, socket.userId))) return;
    io.in(roomId).emit('host-end-meeting');
    const room = io.sockets.adapter.rooms.get(roomId) || new Set();
    room.forEach((id) => io.sockets.sockets.get(id)?.disconnect(true));
  });

  socket.on('host-force-camera', async ({ roomId, targetUserId }) => {
    if (!socket.meetingId || !(await isHostOrCoHost(socket.meetingId, socket.userId))) return;
    const targetSocketId = userSocketMap.get(targetUserId);
    if (targetSocketId) {
      io.to(targetSocketId).emit('meeting:force-camera');
    }
  });



  // Leave room – keep MeetingMember record
  socket.on('leave-room', async () => {
    if (socket.meetingId && socket.userId) {
      await MeetingMember.updateOne({ meetingId: socket.meetingId, userId: socket.userId }, { leftAt: new Date(), isBlocked: false, socketId: null });
      socket.to(socket.roomId).emit('participant-left', socket.id);
      socket.leave(socket.roomId);
      socket.roomId = null;
      socket.meetingId = null;
    }
  });

  // Disconnect handling with 30‑second reconnection grace period
  socket.on('disconnect', async () => {
    if (socket.roomId) {
      // Immediately notify others in the room to remove the video feed
      socket.to(socket.roomId).emit('participant-left', socket.id);
    }
    
    if (socket.meetingId && socket.userId) {
      const timer = setTimeout(async () => {
        await MeetingMember.updateOne({ meetingId: socket.meetingId, userId: socket.userId }, { leftAt: new Date(), isBlocked: false, socketId: null });
        reconTimers.delete(socket.userId);
      }, 30000);
      reconTimers.set(socket.userId, timer);
    }
    // Clean up mapping
    if (socket.userId) {
      userSocketMap.delete(socket.userId);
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
