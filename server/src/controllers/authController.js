const { register, login } = require('../services/authService');

async function registerController(req, res, next) {
  try {
    const result = await register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function loginController(req, res, next) {
  try {
    const result = await login(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { registerController, loginController };