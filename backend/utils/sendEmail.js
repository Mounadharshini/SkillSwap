const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendOTPEmail = async (email, otp) => {

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "SkillSwap Password Reset OTP",

        html: `
        <div style="font-family:Arial;padding:20px">
            <h2>SkillSwap Password Reset</h2>

            <p>Hello,</p>

            <p>Your OTP is</p>

            <h1 style="letter-spacing:5px;color:#4F46E5">
                ${otp}
            </h1>

            <p>This OTP is valid for 5 minutes.</p>

            <p>If you didn't request this, ignore this email.</p>
        </div>
        `
    };

    await transporter.sendMail(mailOptions);

};

module.exports = sendOTPEmail;