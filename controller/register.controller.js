import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import transport from "../config/nodeMailer.js";
import User from "../model/register.model.js";
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const genOTP = Math.floor(100000 + Math.random() * 900000);
        const isExpireOtp = Date.now() + 5 * 60 * 1000;


        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            otp: genOTP,
            otpExpiry: isExpireOtp,
        });
        const sendInfo = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: `please enter your otp`,
            text: `this is your otp ${genOTP} for signup`,
        }
        await transport.sendMail(sendInfo);
        await newUser.save();
        const token = jwt.sign(
            { userId: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const isVerifiedUser = async (req, res) => {
    let { email, otp } = req.body;
    try {
        if (!email || !otp) {
            return res.status(400).json({ message: "all fields are required" });
        }
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "user not existing" });
        };
        if (user.otp !== otp || user.otpExpiry < Date.now()) {
            return res.status(400).json({ message: "otp incorrect" });
        };
        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save();
        res.json({ message: "Email verified successfully!", data: user });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}

export { isVerifiedUser, registerUser };

