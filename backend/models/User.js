const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  proficiency: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
    default: 'Intermediate',
  },
  category: { type: String, default: 'General' },
});

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  skill: { type: String, required: true },
  earnedAt: { type: Date, default: Date.now },
  icon: { type: String, default: '🏅' },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
   password: { type: String, required: true, minlength: 6 },

resetOTP: {
    type: String,
    default: null
},

resetOTPExpire: {
    type: Date,
    default: null
},
    college: { type: String, trim: true, default: '' },
    bio: { type: String, maxlength: 500, default: '' },
    avatar: { type: String, default: '' },
    skillsOffered: [skillSchema],
    skillsWanted: [skillSchema],
    badges: [badgeSchema],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalRatings: { type: Number, default: 0 },
    sessionsCompleted: { type: Number, default: 0 },
    sessionsConducted: { type: Number, default: 0 },
    isOnline: { type: Boolean, default: false },
    lastSeen: { type: Date, default: Date.now },
    matches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.updateRating = function (newRating) {
  const totalScore = this.rating * this.totalRatings + newRating;
  this.totalRatings += 1;
  this.rating = totalScore / this.totalRatings;
};

userSchema.methods.checkAndAwardBadges = function () {
  if (this.sessionsConducted >= 3) {
    this.skillsOffered.forEach((skill) => {
      const badgeName = `Verified ${skill.name} Mentor`;
      const alreadyHas = this.badges.some((b) => b.name === badgeName);
      if (!alreadyHas) {
        this.badges.push({ name: badgeName, skill: skill.name, icon: '🎓' });
      }
    });
  }
  if (this.sessionsCompleted >= 5) {
    const alreadyHas = this.badges.some((b) => b.name === 'Active Learner');
    if (!alreadyHas) {
      this.badges.push({ name: 'Active Learner', skill: 'Learning', icon: '📚' });
    }
  }
  if (this.rating >= 4.5 && this.totalRatings >= 3) {
    const alreadyHas = this.badges.some((b) => b.name === 'Top Rated Mentor');
    if (!alreadyHas) {
      this.badges.push({ name: 'Top Rated Mentor', skill: 'Teaching', icon: '⭐' });
    }
  }
};

module.exports = mongoose.model('User', userSchema);