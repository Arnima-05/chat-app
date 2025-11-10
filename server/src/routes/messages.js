const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { listMessagesController, sendMessageController, updateMessageStatusController } = require('../controllers/messageController');

// Get messages of a chat
router.get('/:chatId', auth, listMessagesController);

// Send a message
router.post('/', auth, sendMessageController);

// Update message status
router.patch('/:id/status', auth, updateMessageStatusController);

module.exports = router;