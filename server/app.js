const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const env = require('./config/environment');

const app = express();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased for E2E tests
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
  skip: (req, res) => env.NODE_ENV === 'test'
});

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"], // Vite dev requires unsafe-eval
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "blob:"],
      mediaSrc: ["'self'", "blob:"],
      connectSrc: [
        "'self'", 
        "ws:", "wss:", 
        "http:", "https:", // allow api calls
        "stun:", "turn:", "turns:" // WebRTC
      ],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false, // Prevents blocking local media devices sometimes
}));

app.use(cors({
  origin: env.CLIENT_URL,
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(mongoSanitize());

// Custom request logger
app.use((req, res, next) => {
  if (env.NODE_ENV !== 'test') {
    const start = Date.now();
    res.on('finish', () => {
      const ms = Date.now() - start;
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${ms}ms`);
    });
  }
  next();
});

// General Rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5000, // Increased limit for dev/tests
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req, res) => env.NODE_ENV === 'test'
});
app.use(limiter);

// Session setup
app.use(
  session({
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: env.MONGODB_URI,
      collectionName: 'sessions',
    }),
    cookie: {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7 // 1 week
    }
  })
);

const configRoutes = require('./routes/config');
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const taskRoutes = require('./routes/tasks');
const noteRoutes = require('./routes/notes');
const calendarRoutes = require('./routes/calendar');
const meetingRoutes = require('./routes/meetings');
const documentRoutes = require('./routes/documents');
const folderRoutes = require('./routes/folders');
const aiRoutes = require('./routes/ai');
const chatRoutes = require('./routes/chat');
const searchRoutes = require('./routes/search');
const notificationRoutes = require('./routes/notifications');
const settingsRoutes = require('./routes/settings');

// Healthcheck
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, data: { status: 'ok' } });
});

// API Routes
app.use('/api/config', configRoutes);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/settings', settingsRoutes);

// Production Static Serving
if (env.NODE_ENV === 'production') {
  const path = require('path');
  const clientDist = path.join(__dirname, '../client/dist');
  app.use(express.static(clientDist));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  if (err.name === 'CastError' || err.name === 'BSONError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  
  if (env.NODE_ENV !== 'test') {
    console.error(`[Unhandled Error]: ${err.stack}`);
  }
  
  res.status(err.status || 500).json({
    success: false,
    message: env.NODE_ENV === 'production' ? 'Internal server error' : err.message
  });
});

module.exports = app;

