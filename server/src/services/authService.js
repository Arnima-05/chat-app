const User = require('../models/User');
const { generateToken } = require('../utils/token');

async function register({ name, email, password, avatar }) {
  if (!name || !email || !password) {
    const err = new Error('Missing fields');
    err.status = 400;
    throw err;
  }
  const exists = await User.findOne({ email });
  if (exists) {
    const err = new Error('Email already registered');
    err.status = 400;
    throw err;
  }
  const user = await User.create({ name, email, password, avatar });
  const token = generateToken(user._id);
  return { token, user: { _id: user._id, name: user.name, email: user.email, avatar: user.avatar } };
}

async function login({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) {
    const err = new Error('Invalid credentials');
    err.status = 400;
    throw err;
  }
  const match = await user.matchPassword(password);
  if (!match) {
    const err = new Error('Invalid credentials');
    err.status = 400;
    throw err;
  }
  const token = generateToken(user._id);
  return { token, user: { _id: user._id, name: user.name, email: user.email, avatar: user.avatar } };
}

module.exports = { register, login };