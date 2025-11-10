const { listChatsForUser, createOrGetChat, updateGroupChat } = require('../services/chatService');

async function listChatsController(req, res, next) {
  try {
    const chats = await listChatsForUser(req.user._id);
    res.json(chats);
  } catch (err) {
    next(err);
  }
}

async function createChatController(req, res, next) {
  try {
    const { userId, isGroup, name, participants } = req.body;
    const { chat, created } = await createOrGetChat({ requesterId: req.user._id, userId, isGroup, name, participants });
    res.status(created ? 201 : 200).json(chat);
  } catch (err) {
    next(err);
  }
}

async function updateGroupChatController(req, res, next) {
  try {
    const updated = await updateGroupChat(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

module.exports = { listChatsController, createChatController, updateGroupChatController };