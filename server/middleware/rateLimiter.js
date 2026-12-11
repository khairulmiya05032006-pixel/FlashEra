const rateLimit = require('express-rate-limit');

const aiUserLimiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 20,
  keyGenerator: (req) => req.user?._id || req.ip,
  handler: (req, res, next, options) => {
    res.status(429).json({ success: false, message: 'Too many requests. Wait a moment.' });
  }
});

const aiGlobalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 500,
  keyGenerator: () => 'global-ai',
  handler: (req, res, next, options) => {
    res.status(429).json({ success: false, message: 'Global AI rate limit exceeded. Try again later.' });
  }
});

module.exports = { aiUserLimiter, aiGlobalLimiter };
