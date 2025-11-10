const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { listUsersController } = require('../controllers/userController');

// Get all other users
router.get('/', auth, listUsersController);

module.exports = router;