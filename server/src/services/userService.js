const User = require('../models/User');

async function searchUsers(currentUserId, search) {
  const query = search
    ? { $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ] }
    : {};
  const users = await User.find({ _id: { $ne: currentUserId }, ...query }).select('-password');
  return users;
}

module.exports = { searchUsers };