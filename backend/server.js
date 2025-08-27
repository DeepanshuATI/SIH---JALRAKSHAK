import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db-simple.js";
import authRoutes from "./routes/auth.route.js";
import waterRoutes from "./routes/water.route.js";
import adminRoutes from "./routes/simpleAdmin.route.js";
import errorHandler from "./middleware/errorHandler.js";
import mongoose from "mongoose";

dotenv.config({ override: true });


if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'water_app_fallback_secret_key_2024';
  console.log('⚠️ JWT_SECRET not set, using fallback key (not recommended for production)');
}


process.env.PORT = '5000';

await connectDB();

const app = express();
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));


app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, {
    body: req.body,
    contentType: req.get('Content-Type')
  });
  next();
});


app.use("/api/auth", authRoutes);
app.use("/api/water", waterRoutes);
app.use("/api/admin", adminRoutes);


app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    port: process.env.PORT || 5000,
    database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected"
  });
});


app.use((req, res) => res.status(404).json({ msg: "Not found" }));


app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Auth server running on port ${PORT}`);
  console.log(`🌐 Frontend URL: http://localhost:3000`);
  console.log(`🔗 API Base: http://localhost:${PORT}/api`);
  console.log(`📊 Health Check: http://localhost:${PORT}/health`);
});
