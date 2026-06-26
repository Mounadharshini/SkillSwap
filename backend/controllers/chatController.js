const Message = require('../models/Message');
const Match = require('../models/Match');

const sendMessage = async (req, res) => {
  try {
    const { matchId, receiverId, content, type } = req.body;
    const message = await Message.create({
      match: matchId, sender: req.user._id,
      receiver: receiverId, content, type: type || 'text',
    });
    await message.populate('sender', 'name avatar');
    await message.populate('receiver', 'name avatar');
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({ match: req.params.matchId })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .sort({ createdAt: 1 });
    await Message.updateMany(
      { match: req.params.matchId, receiver: req.user._id, read: false },
      { read: true, readAt: new Date() }
    );
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getConversations = async (req, res) => {
  try {
    const matches = await Match.find({
      $or: [{ user1: req.user._id }, { user2: req.user._id }],
      status: 'accepted',
    })
      .populate('user1', 'name avatar rating isOnline')
      .populate('user2', 'name avatar rating isOnline');
    const conversations = await Promise.all(
      matches.map(async (match) => {
        const lastMessage = await Message.findOne({ match: match._id })
          .sort({ createdAt: -1 }).populate('sender', 'name');
        const unreadCount = await Message.countDocuments({
          match: match._id, receiver: req.user._id, read: false,
        });
        const otherUser =
          match.user1._id.toString() === req.user._id.toString() ? match.user2 : match.user1;
        return { matchId: match._id, otherUser, matchedSkills: match.matchedSkills, lastMessage, unreadCount };
      })
    );
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const requestMatch = async (req, res) => {
  try {
    const { targetUserId, matchedSkills } = req.body;
    const existing = await Match.findOne({
      $or: [
        { user1: req.user._id, user2: targetUserId },
        { user1: targetUserId, user2: req.user._id },
      ],
    });
    if (existing) return res.json({ message: 'Match already exists', match: existing });
    const match = await Match.create({
      user1: req.user._id, user2: targetUserId,
      matchedSkills: matchedSkills || [], initiatedBy: req.user._id, status: 'accepted',
    });
    await match.populate(['user1', 'user2'], 'name avatar email');
    res.status(201).json(match);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { sendMessage, getMessages, getConversations, requestMatch };