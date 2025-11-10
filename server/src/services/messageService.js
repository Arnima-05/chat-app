const Message = require('../models/Message');
const Chat = require('../models/Chat');

async function getMessages(chatId) {
  const messages = await Message.find({ chat: chatId })
    .populate('sender', 'name email avatar')
    .sort({ createdAt: 1 });
  return messages;
}

async function createMessage({ chatId, senderId, content }) {
  if (!chatId || !content) {
    const err = new Error('chatId and content are required');
    err.status = 400;
    throw err;
  }
  const message = await Message.create({ chat: chatId, sender: senderId, content });
  const populated = await message.populate('sender', 'name email avatar');
  await Chat.findByIdAndUpdate(chatId, { latestMessage: populated._id });
  return populated;
}

async function updateMessageStatus(id, status) {
  if (!['sent', 'delivered', 'seen'].includes(status)) {
    const err = new Error('Invalid status');
    err.status = 400;
    throw err;
  }
  const message = await Message.findByIdAndUpdate(id, { status }, { new: true });
  return message;
}

module.exports = { getMessages, createMessage, updateMessageStatus };