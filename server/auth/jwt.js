const dotenv = require('dotenv');
dotenv.config();
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET;

if (!SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}

const signToken = (payload) => {
  return jwt.sign(payload, SECRET, {
    expiresIn: '10m',
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, SECRET);
};

module.exports = { signToken, verifyToken };