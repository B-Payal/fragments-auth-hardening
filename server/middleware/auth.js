const { verifyToken } = require('../auth/jwt');
const blacklistedTokens = require('../data/tokenBlacklist');

const auth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required'
    });
  }

  const token = authHeader.split(' ')[1];

  if (blacklistedTokens.has(token)) {
    return res.status(401).json({
      error: 'Token has been revoked'
    });
  }

  try {
    const decoded = verifyToken(token);

    req.token = token;
    req.user = {
      userId: decoded.userId,
      role: decoded.role
    };

    next();
  } catch (err) {
    return res.status(401).json({
      error: 'Invalid token'
    });
  }
};

module.exports = auth;