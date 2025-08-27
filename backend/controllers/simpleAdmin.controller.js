import jwt from "jsonwebtoken";
import { validateAdminCredentials, getAdminInfo } from "../models/simpleAdmin.js";

const issueAdminJwt = () =>
  jwt.sign({ 
    id: 'admin', 
    username: 'admin', 
    role: 'admin' 
  }, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: "24h" });


export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ msg: "Username and password required" });
    }

    
    if (!validateAdminCredentials(username, password)) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    const token = issueAdminJwt();
    
    res.json({
      msg: "Login successful",
      token,
      admin: getAdminInfo()
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


export const getAdminProfile = async (req, res) => {
  try {
    res.json({ admin: getAdminInfo() });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};


export const healthCheck = async (req, res) => {
  try {
    res.json({ 
      status: "OK", 
      message: "Admin system is running",
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
