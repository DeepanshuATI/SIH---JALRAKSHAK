import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { genOtp, inMinutes, sendEmailOtp, sendSmsOtp } from "../services/opt.service.js";
import { storeOtp, verifyOtp as verifyOtpFromStore } from "../utils/otpStore.js";

const issueJwt = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "1h" });

const issueTempJwt = (userId) =>
  jwt.sign({ id: userId, stage: "otp" }, process.env.JWT_SECRET, { expiresIn: "15m" });

//register
export const register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name, email, phone, password: hashed,
      twoFactorEnabled: true,
      twoFactorMethod: "email", 
      isVerified: true 
    });

    res.status(201).json({ msg: "Registration successful! You can now login." });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found" });
    if (user.isVerified) return res.status(400).json({ msg: "Already verified" });
    
    
    const otpKey = `register_${email}`;
    const result = verifyOtpFromStore(otpKey, otp);
    
    if (!result.valid) {
      return res.status(400).json({ msg: result.reason });
    }

    user.isVerified = true;
    await user.save();

    res.json({ msg: "Account verified successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password, channel } = req.body; 

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found" });
    if (!user.isVerified) return res.status(400).json({ msg: "Account not verified" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ msg: "Invalid credentials" });

    
    const loginOtp = genOtp();
    const otpKey = `login_${user._id}`;
    storeOtp(otpKey, loginOtp, 10);
    
    const method = channel === "sms" || channel === "email" ? channel : user.twoFactorMethod;

    if (method === "sms") {
      await sendSmsOtp({ to: user.phone, otp: loginOtp });
    } else {
      await sendEmailOtp({ to: user.email, otp: loginOtp, subject: "Your login OTP" });
    }

    const tempToken = issueTempJwt(user._id);
    res.json({ msg: "OTP sent for login verification", tempToken, method });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


export const verifyLoginOtp = async (req, res) => {
  try {
    const { tempToken, otp } = req.body;
    console.log(`🔐 OTP verification attempt, OTP: ${otp}`);
    
    if (!tempToken || !otp) {
      console.log(`❌ Missing fields: tempToken=${!!tempToken}, otp=${!!otp}`);
      return res.status(400).json({ msg: "Missing fields" });
    }

    let payload;
    try {
      payload = jwt.verify(tempToken, process.env.JWT_SECRET);
      console.log(`✅ Temp token verified for user: ${payload.id}`);
    } catch (jwtError) {
      console.log(`❌ JWT verification failed:`, jwtError.message);
      return res.status(401).json({ msg: "Invalid or expired temp token" });
    }
    
    if (payload.stage !== "otp") {
      console.log(`❌ Wrong token stage: ${payload.stage}`);
      return res.status(400).json({ msg: "Wrong token stage" });
    }

    const user = await User.findById(payload.id);
    if (!user) {
      console.log(`❌ User not found for ID: ${payload.id}`);
      return res.status(400).json({ msg: "User not found" });
    }
    
    console.log(`🔍 Verifying OTP for user: ${user.email}`);
    
    const otpKey = `login_${user._id}`;
    const result = verifyOtpFromStore(otpKey, otp);
    
    if (!result.valid) {
      console.log(`❌ OTP verification failed: ${result.reason}`);
      return res.status(400).json({ msg: result.reason });
    }

    console.log(`✅ OTP verified successfully for: ${user.email}`);
    const token = issueJwt(user._id);
    console.log(`🎉 Login successful for: ${user.email}, JWT token issued`);
    
    res.json({ msg: "Login successful", token });
  } catch (err) {
    console.error(`❌ OTP verification error:`, err.message);
    res.status(500).json({ msg: err.message });
  }
};


export const update2fa = async (req, res) => {
  try {
    const { email, enabled, method } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found" });

    if (typeof enabled === "boolean") user.twoFactorEnabled = enabled;
    if (method && ["email", "sms"].includes(method)) user.twoFactorMethod = method;

    await user.save();
    res.json({ msg: "2FA settings updated", twoFactorEnabled: user.twoFactorEnabled, twoFactorMethod: user.twoFactorMethod });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


export const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ msg: "User not found" });
    
    res.json({ user });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


export const resendOtp = async (req, res) => {
  try {
    const { email, phone } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found" });
    if (user.isVerified) return res.status(400).json({ msg: "User already verified" });

    const otp = genOtp();
    const otpKey = `register_${email}`;
    storeOtp(otpKey, otp, 10);

    if (user.twoFactorMethod === "sms") {
      await sendSmsOtp({ to: phone, otp });
    } else {
      await sendEmailOtp({ to: email, otp, subject: "Verify your account" });
    }

    res.json({ msg: "OTP resent successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


export const resendLoginOtp = async (req, res) => {
  try {
    const { email, phone } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found" });
    if (!user.isVerified) return res.status(400).json({ msg: "Verify your account first" });

    const loginOtp = genOtp();
    const otpKey = `login_${user._id}`;
    storeOtp(otpKey, loginOtp, 10);

    if (user.twoFactorMethod === "sms") {
      await sendSmsOtp({ to: phone, otp: loginOtp });
    } else {
      await sendEmailOtp({ to: email, otp: loginOtp, subject: "Your login OTP" });
    }

    res.json({ msg: "Login OTP resent successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
