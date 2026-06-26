const Session = require('../models/Session');
const User = require('../models/User');

const createSession = async (req, res) => {
  try {
    const { matchId, skill, scheduledAt, duration, meetingLink, notes, learnerId } = req.body;
    const session = await Session.create({
      match: matchId, teacher: req.user._id, learner: learnerId,
      skill, scheduledAt: new Date(scheduledAt),
      duration: duration || 60, meetingLink: meetingLink || '', notes: notes || '',
    });
    await session.populate(['teacher', 'learner'], 'name email');
    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMySessions = async (req, res) => {
  try {
    const sessions = await Session.find({
      $or: [{ teacher: req.user._id }, { learner: req.user._id }],
    })
      .populate('teacher', 'name email rating avatar')
      .populate('learner', 'name email rating avatar')
      .populate('match')
      .sort({ scheduledAt: 1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const updateSession = async (req, res) => {
  try {
    const { status, meetingLink, scheduledAt, notes } = req.body;
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    const isParticipant =
      session.teacher.toString() === req.user._id.toString() ||
      session.learner.toString() === req.user._id.toString();
    if (!isParticipant) return res.status(403).json({ message: 'Not authorized' });
    if (status) session.status = status;
    if (meetingLink !== undefined) session.meetingLink = meetingLink;
    if (scheduledAt) session.scheduledAt = new Date(scheduledAt);
    if (notes !== undefined) session.notes = notes;
    if (status === 'completed') {
      const teacher = await User.findById(session.teacher);
      const learner = await User.findById(session.learner);
      if (teacher) { teacher.sessionsConducted += 1; teacher.checkAndAwardBadges(); await teacher.save(); }
      if (learner) { learner.sessionsCompleted += 1; learner.checkAndAwardBadges(); await learner.save(); }
    }
    const updated = await session.save();
    await updated.populate(['teacher', 'learner'], 'name email avatar');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const submitReview = async (req, res) => {
  try {
    const { rating, comment, revieweeId } = req.body;
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    if (session.status !== 'completed')
      return res.status(400).json({ message: 'Can only review completed sessions' });
    const alreadyReviewed = session.reviews.some(
      r => r.reviewer.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) return res.status(400).json({ message: 'Already reviewed' });
    session.reviews.push({ reviewer: req.user._id, reviewee: revieweeId, rating, comment: comment || '' });
    await session.save();
    const reviewee = await User.findById(revieweeId);
    if (reviewee) { reviewee.updateRating(rating); reviewee.checkAndAwardBadges(); await reviewee.save(); }
    res.json({ message: 'Review submitted', session });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createSession, getMySessions, updateSession, submitReview };