const csrfProtection = (req, res, next) => {
  const token = req.headers['x-csrf-token'];

  if (!token) {
    return res.status(403).json({
      error: 'CSRF token missing'
    });
  }

  next();
};

module.exports = csrfProtection;