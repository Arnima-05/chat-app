const { getMessages, createMessage, updateMessageStatus } = require('../services/messageService');

async function listMessagesController(req, res, next) {
  try {
    const messages = await getMessages(req.params.chatId);
    res.json(messages);
  } catch (err) {
    next(err);
  }
}

async function sendMessageController(req, res, next) {
  try {
    const { chatId, content } = req.body;
    const msg = await createMessage({ chatId, senderId: req.user._id, content });
    const io = req.app.get('io');
    io.to(`chat_${chatId}`).emit('message received', msg);
    io.to(`chat_${chatId}`).emit('message preview', { chatId, message: msg });
    // Notify other participants via their personal rooms
    // We avoid querying Chat again here to keep it lightweight; frontend can fetch notifications
    res.status(201).json(msg);
  } catch (err) {
    next(err);
  }
}

async function updateMessageStatusController(req, res, next) {
  try {
    const { status } = req.body;
    const message = await updateMessageStatus(req.params.id, status);
    const io = req.app.get('io');
    io.to(`chat_${message.chat}`).emit('message status', { messageId: message._id, status });
    res.json(message);
  } catch (err) {
    next(err);
  }
}

module.exports = { listMessagesController, sendMessageController, updateMessageStatusController };