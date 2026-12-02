
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Import routes
const vehicleRoutes = require("./routes/vehicleRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const detectionRoutes = require("./routes/detectionRoutes");
const trafficRoutes = require("./routes/trafficRoutes");
const plazaRoutes = require("./routes/plazaRoutes");

// Middleware
// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://ai-automation-toll-gate.netlify.app"
    ]
  })
);
  


app.use(express.json());

// Home API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI Automated Toll Gate API is running"
  });
});

// API Routes
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/detection", detectionRoutes);
app.use("/api/traffic", trafficRoutes);
app.use("/api/plazas", plazaRoutes);

// Server port
const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
