import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    
    if (uri) {
      // Try to connect to real MongoDB
      console.log("🔌 Connecting to MongoDB...");
      await mongoose.connect(uri);
      console.log("✅ MongoDB connected successfully");
    } else {
      // Use in-memory MongoDB for development
      console.log("ℹ️ MONGODB_URI not set, using in-memory database");
      
      try {
        const { MongoMemoryServer } = await import("mongodb-memory-server");
        const mem = await MongoMemoryServer.create();
        const memUri = mem.getUri();
        
        console.log("🔄 Setting up in-memory MongoDB...");
        await mongoose.connect(memUri);
        console.log("✅ In-memory MongoDB ready for development");
        console.log("⚠️ Note: Data will be lost when server restarts");
        
        // Store for cleanup
        global.mongoMemoryServer = mem;
      } catch (memErr) {
        console.error("❌ Failed to setup in-memory MongoDB:", memErr.message);
        console.error("💡 Trying to continue without database...");
        
        // Try to connect to a dummy URI (this will fail but won't crash)
        try {
          await mongoose.connect("mongodb://localhost:27017/dummy");
        } catch {
          console.log("⚠️ Running without database connection");
        }
      }
    }
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    console.log("⚠️ Server will continue without database");
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('✅ Database connection closed');
    }
    if (global.mongoMemoryServer) {
      await global.mongoMemoryServer.stop();
      console.log('✅ Memory server stopped');
    }
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

export default connectDB;
