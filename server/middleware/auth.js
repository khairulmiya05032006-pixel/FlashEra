const requireAuth = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Please log in.' });
  }
  
  // Attach user id to req.user for convenience
  req.user = { _id: req.session.userId };
  next();
};

module.exports = { requireAuth };
