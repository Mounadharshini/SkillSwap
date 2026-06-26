const express = require('express');
const router = express.Router();
const { createSession, getMySessions, updateSession, submitReview } = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createSession);
router.get('/', protect, getMySessions);
router.put('/:id', protect, updateSession);
router.post('/:id/review', protect, submitReview);

module.exports = router;