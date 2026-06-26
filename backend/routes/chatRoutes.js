const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, getConversations, requestMatch } = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.post('/send', protect, sendMessage);
router.get('/conversations', protect, getConversations);
router.post('/match-request', protect, requestMatch);
router.get('/:matchId', protect, getMessages);

module.exports = router;