const Chat = require('../models/Chat');

async function listChatsForUser(userId) {
  const chats = await Chat.find({ participants: userId })
    .populate('participants', 'name email avatar')
    .populate({ path: 'latestMessage', populate: { path: 'sender', select: 'name email avatar' } })
    .sort({ updatedAt: -1 });
  return chats;
}

async function createOrGetChat({ requesterId, userId, isGroup, name, participants }) {
  if (isGroup) {
    if (!Array.isArray(participants) || participants.length < 2) {
      const err = new Error('Group needs at least 2 participants');
      err.status = 400;
      throw err;
    }
    const chat = await Chat.create({ name: name || 'New Group', isGroup: true, participants: [...new Set([requesterId, ...participants])] });
    const populated = await chat.populate('participants', 'name email avatar');
    return { chat: populated, created: true };
  }
  if (!userId) {
    const err = new Error('userId required');
    err.status = 400;
    throw err;
  }
  let chat = await Chat.findOne({ isGroup: false, participants: { $all: [requesterId, userId], $size: 2 } })
    .populate('participants', 'name email avatar')
    .populate({ path: 'latestMessage', populate: { path: 'sender', select: 'name email avatar' } });
  if (chat) return { chat, created: false };
  chat = await Chat.create({ isGroup: false, participants: [requesterId, userId] });
  const populated = await chat.populate('participants', 'name email avatar');
  return { chat: populated, created: true };
}

async function updateGroupChat(chatId, { name, addParticipants, removeParticipants }) {
  const chat = await Chat.findById(chatId);
  if (!chat) {
    const err = new Error('Chat not found');
    err.status = 404;
    throw err;
  }
  if (!chat.isGroup) {
    const err = new Error('Not a group chat');
    err.status = 400;
    throw err;
  }
  if (name) chat.name = name;
  if (Array.isArray(addParticipants)) chat.participants = [...new Set([...chat.participants, ...addParticipants])];
  if (Array.isArray(removeParticipants)) chat.participants = chat.participants.filter(id => !removeParticipants.includes(String(id)));
  await chat.save();
  const populated = await Chat.findById(chat._id)
    .populate('participants', 'name email avatar')
    .populate({ path: 'latestMessage', populate: { path: 'sender', select: 'name email avatar' } });
  return populated;
}

module.exports = { listChatsForUser, createOrGetChat, updateGroupChat };