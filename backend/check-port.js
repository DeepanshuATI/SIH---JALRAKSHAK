import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.json({ 
    message: "Port check successful",
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server is running on port ${PORT}`);
  console.log(`🌐 Test URL: http://localhost:${PORT}`);
  console.log(`📝 To stop: Press Ctrl+C`);
});



