const { searchUsers } = require('../services/userService');

async function listUsersController(req, res, next) {
  try {
    const search = req.query.search || '';
    const users = await searchUsers(req.user._id, search);
    res.json(users);
  } catch (err) {
    next(err);
  }
}

module.exports = { listUsersController };