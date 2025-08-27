// Simple auth middleware for JSON Server
module.exports = (req, res, next) => {
  // Skip auth for public routes
  if (req.path === '/api/admin/login' || req.path === '/api/health') {
    return next();
  }

  // Check for admin routes
  if (req.path.startsWith('/api/admin/')) {
    const token = req.headers.authorization;
    if (!token || !token.includes('admin')) {
      return res.status(401).json({ msg: 'Unauthorized' });
    }
  }

  // Check for user routes
  if (req.path.startsWith('/api/auth/') || req.path.startsWith('/api/water/')) {
    const token = req.headers.authorization;
    if (!token) {
      return res.status(401).json({ msg: 'Unauthorized' });
    }
  }

  next();
};
