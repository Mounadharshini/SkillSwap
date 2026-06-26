const express = require('express');
const router = express.Router();
const { updateProfile, getUserById, getSkillsListing, getMatches, getLeaderboard } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.put('/profile', protect, updateProfile);
router.get('/leaderboard', protect, getLeaderboard);
router.get('/skills', protect, getSkillsListing);
router.get('/matches', protect, getMatches);
router.get('/:id', protect, getUserById);

module.exports = router;