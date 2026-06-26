const User = require('../models/User');

const updateProfile = async (req, res) => {
  try {
    const { name, college, bio, skillsOffered, skillsWanted } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (name) user.name = name;
    if (college !== undefined) user.college = college;
    if (bio !== undefined) user.bio = bio;
    if (skillsOffered) user.skillsOffered = skillsOffered;
    if (skillsWanted) user.skillsWanted = skillsWanted;
    const updated = await user.save();
    res.json({
      _id: updated._id, name: updated.name, email: updated.email,
      college: updated.college, bio: updated.bio,
      skillsOffered: updated.skillsOffered, skillsWanted: updated.skillsWanted,
      badges: updated.badges, rating: updated.rating, totalRatings: updated.totalRatings,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -matches');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getSkillsListing = async (req, res) => {
  try {
    const { search } = req.query;
    let users = await User.find({ _id: { $ne: req.user._id } })
      .select('name college skillsOffered skillsWanted rating totalRatings badges sessionsCompleted sessionsConducted avatar')
      .lean();
    if (search) {
      const term = search.toLowerCase();
      users = users.filter(u =>
        u.skillsOffered.some(s => s.name.toLowerCase().includes(term)) ||
        u.skillsWanted.some(s => s.name.toLowerCase().includes(term)) ||
        u.name.toLowerCase().includes(term)
      );
    }
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const myOfferedSkills = currentUser.skillsOffered.map(s => s.name.toLowerCase());
    const myWantedSkills = currentUser.skillsWanted.map(s => s.name.toLowerCase());
    if (!myOfferedSkills.length && !myWantedSkills.length) return res.json([]);
    const allUsers = await User.find({ _id: { $ne: currentUser._id } }).select('-password').lean();
    const scored = allUsers.map(user => {
      const theirOffered = user.skillsOffered.map(s => s.name.toLowerCase());
      const theirWanted = user.skillsWanted.map(s => s.name.toLowerCase());
      const theyCanTeachMe = theirOffered.filter(s => myWantedSkills.includes(s));
      const iCanTeachThem = myOfferedSkills.filter(s => theirWanted.includes(s));
      const isBidirectional = theyCanTeachMe.length > 0 && iCanTeachThem.length > 0;
      let score = (theyCanTeachMe.length + iCanTeachThem.length) * 10;
      if (isBidirectional) score += 20;
      score += user.rating * 2;
      return { ...user, matchScore: score, theyCanTeachMe, iCanTeachThem, isBidirectional };
    });
    res.json(scored.filter(u => u.matchScore > 0).sort((a, b) => b.matchScore - a.matchScore).slice(0, 20));
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ sessionsCompleted: { $gt: 0 } })
      .select('name college rating totalRatings sessionsCompleted sessionsConducted badges avatar')
      .sort({ sessionsConducted: -1, rating: -1 })
      .limit(20).lean();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { updateProfile, getUserById, getSkillsListing, getMatches, getLeaderboard };