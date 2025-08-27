import mongoose from "mongoose";

const checkMongo = async () => {
  try {
    console.log("🔌 Checking MongoDB connection...");
    
    // Try to connect to MongoDB
    await mongoose.connect("mongodb://localhost:27017/water_app");
    console.log("✅ MongoDB is running and accessible!");
    
    // Check database info
    const dbName = mongoose.connection.db.databaseName;
    console.log(`📊 Connected to database: ${dbName}`);
    
    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`📁 Collections found: ${collections.length}`);
    collections.forEach(col => {
      console.log(`  - ${col.name}`);
    });
    
    await mongoose.disconnect();
    console.log("✅ Connection test completed successfully!");
    
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    console.log("\n💡 Troubleshooting steps:");
    console.log("1. Make sure MongoDB is installed");
    console.log("2. Start MongoDB service: mongod");
    console.log("3. Check if MongoDB is running on port 27017");
    console.log("4. Try: netstat -an | findstr 27017");
  }
};

checkMongo();
