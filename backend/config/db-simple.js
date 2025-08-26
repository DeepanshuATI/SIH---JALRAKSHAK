import mongoose from "mongoose";

const connectDB = async () => {
  try {
    
    if (process.env.MONGODB_URI) {
      console.log("🔌 Connecting to MongoDB...");
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("✅ MongoDB connected successfully");
      return;
    }
    
    
    console.log("ℹ️ No MONGODB_URI set, trying local MongoDB...");
    try {
      await mongoose.connect("mongodb://localhost:27017/water_app");
      console.log("✅ Connected to local MongoDB");
      return;
    } catch (localError) {
      console.log("ℹ️ Local MongoDB not available");
    }
    
    
    console.log("⚠️ No database connection available");
    console.log("💡 The app will work but data won't persist");
    
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    console.log("⚠️ Continuing without database...");
  }
};

export default connectDB;

