import express from "express";
import cors from "cors";

const app = express();


app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
  res.json({ 
    message: "Server is running!",
    timestamp: new Date().toISOString(),
    port: process.env.PORT || 5000
  });
});


app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    port: process.env.PORT || 5000
  });
});


app.post("/api/auth/test", (req, res) => {
  res.json({ 
    message: "Auth endpoint working!",
    body: req.body,
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Simple server running on port ${PORT}`);
  console.log(`🌐 Test URL: http://localhost:${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/health`);
  console.log(`🔗 API Test: POST http://localhost:${PORT}/api/auth/test`);
});

