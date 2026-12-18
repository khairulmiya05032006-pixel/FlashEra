const session = require('express-session');
const MongoStore = require('connect-mongo');
const env = require('./environment');

const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7; // 1 week

/**
 * Normalize an HTTP Origin string by trimming spaces and trailing slashes.
 */
function normalizeOrigin(value) {
  return typeof value === 'string' ? value.trim().replace(/\/+$/, '') : '';
}

/**
 * Validate incoming browser origins against configured CLIENT_URL entries.
 */
function corsOriginValidator(origin, callback) {
  if (!origin) return callback(null, true);
  const normalized = normalizeOrigin(origin);
  if (env.ALLOWED_ORIGINS.includes(normalized)) {
    return callback(null, true);
  }
  return callback(new Error(`Not allowed by CORS: ${origin}`));
}

/**
 * Build cookie flags compatible with local HTTP dev and cross-origin HTTPS deployments.
 */
function getSessionCookieOptions() {
  const isProd = env.NODE_ENV === 'production';
  const sameSite = env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');
  return {
    httpOnly: true,
    secure: isProd || sameSite === 'none',
    sameSite,
    path: '/',
    maxAge: SESSION_MAX_AGE_MS,
  };
}

const sessionMiddleware = session({
  secret: env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  proxy: env.NODE_ENV === 'production',
  store: MongoStore.create({
    mongoUrl: env.MONGODB_URI,
    collectionName: 'sessions',
  }),
  cookie: getSessionCookieOptions(),
});

/**
 * Clear the active session cookie using the exact options with which it was issued.
 */
function clearSessionCookie(res) {
  const { httpOnly, secure, sameSite, path } = getSessionCookieOptions();
  res.clearCookie('connect.sid', { httpOnly, secure, sameSite, path });
}

module.exports = {
  sessionMiddleware,
  corsOriginValidator,
  getSessionCookieOptions,
  clearSessionCookie,
};
