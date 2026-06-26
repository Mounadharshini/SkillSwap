const otpGenerator = require("otp-generator");
const sendOTPEmail = require("../utils/sendEmail");
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

const register = async (req, res) => {
  try {
    const { name, email, password, college } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required' });
    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: 'User already exists with this email' });
    const user = await User.create({ name, email, password, college: college || '' });
    const token = generateToken(user._id);
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, college: user.college, token });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    const token = generateToken(user._id);
    res.json({
      _id: user._id, name: user.name, email: user.email,
      college: user.college, skillsOffered: user.skillsOffered,
      skillsWanted: user.skillsWanted, badges: user.badges,
      rating: user.rating, totalRatings: user.totalRatings,
      sessionsCompleted: user.sessionsCompleted,
      sessionsConducted: user.sessionsConducted, token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login' });
  }
};
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        console.log("Email received from frontend:", email);

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "Email not registered"
            });
        }

        console.log("Email found in database:", user.email);

        const otp = otpGenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false
        });

        user.resetOTP = otp;
        user.resetOTPExpire = Date.now() + 5 * 60 * 1000;

        await user.save();

        await sendOTPEmail(email, otp);

        res.json({
            message: "OTP sent successfully"
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: error.message
        });
    }
};
const verifyOTP = async (req, res) => {

    try {

        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });

        }

        if (user.resetOTP !== otp) {

            return res.status(400).json({
                message: "Invalid OTP"
            });

        }

        if (user.resetOTPExpire < Date.now()) {

            return res.status(400).json({
                message: "OTP Expired"
            });

        }

        res.json({
            message: "OTP Verified"
        });

    }

    catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};
const resetPassword = async (req, res) => {

    try {

        const { email, otp, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });

        }

        if (user.resetOTP !== otp) {

            return res.status(400).json({
                message: "Invalid OTP"
            });

        }

       if (!user.resetOTPExpire || user.resetOTPExpire < Date.now()) {
    return res.status(400).json({
        message: "OTP Expired"
    });

        }
        user.password = password;
        
        user.resetOTP = null;
        user.resetOTPExpire = null;

        await user.save();

        res.json({

            message: "Password Reset Successful"

        });

    }

    catch (error) {

        res.status(500).json({

            message: error.message

        });

    }

};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
    register,
    login,
    getMe,
    forgotPassword,
    verifyOTP,
    resetPassword
};
