const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { listChatsController, createChatController, updateGroupChatController } = require('../controllers/chatController');

// Get all chats for logged-in user
router.get('/', auth, listChatsController);

// Create or get one-to-one chat
router.post('/', auth, createChatController);

// Update group participants or name
router.patch('/:id', auth, updateGroupChatController);

module.exports = router;