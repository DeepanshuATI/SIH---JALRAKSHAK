import mongoose from "mongoose";
import Admin from "./models/admin.model.js";
import bcrypt from "bcryptjs";

const testConnection = async () => {
  try {
    console.log("🔌 Testing MongoDB connection...");
    
    // Try to connect to MongoDB
    await mongoose.connect("mongodb://localhost:27017/water_app");
    console.log("✅ MongoDB connected successfully!");
    
    // Check if admin users exist
    const existingAdmins = await Admin.find({});
    console.log(`📊 Found ${existingAdmins.length} existing admin(s)`);
    
    if (existingAdmins.length === 0) {
      console.log("🆕 No admin users found. Creating default admin...");
      
      // Create default admin
      const hashedPassword = await bcrypt.hash('admin123', 12);
      const admin = await Admin.create({
        username: 'admin',
        email: 'admin@jalrakshak.com',
        password: hashedPassword,
        role: 'admin',
        permissions: ['view_users', 'view_analytics', 'manage_complaints'],
        isActive: true
      });
      
      console.log('🎉 Admin created successfully!');
      console.log(`Username: ${admin.username}`);
      console.log(`Password: admin123`);
      console.log(`Role: ${admin.role}`);
    } else {
      console.log("✅ Admin users already exist:");
      existingAdmins.forEach(admin => {
        console.log(`- ${admin.username} (${admin.role})`);
      });
    }
    
    // Test admin login
    console.log("\n🧪 Testing admin login...");
    const testAdmin = await Admin.findOne({ username: 'admin' });
    if (testAdmin) {
      const isPasswordValid = await testAdmin.comparePassword('admin123');
      if (isPasswordValid) {
        console.log("✅ Admin login test successful!");
      } else {
        console.log("❌ Admin password verification failed!");
      }
    }
    
    await mongoose.disconnect();
    console.log("✅ Database connection closed");
    
  } catch (error) {
    console.error("❌ Connection failed:", error.message);
    console.log("💡 Make sure MongoDB is running on localhost:27017");
  }
};

testConnection();
