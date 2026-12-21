const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ===============================
// Middleware
// ===============================
app.use(cors({ origin: "*" }));
app.use(express.json());

// ===============================
// Routes
// ===============================
const authRoutes = require("./routes/auth");
const donorRoutes = require("./routes/donors");
const patientRoutes = require("./routes/patients");
const bankRoutes = require("./routes/banks");
const campRoutes = require("./routes/camps");
const requestRoutes = require("./routes/requests");

// ===============================
// Mount Routes
// ===============================
app.use("/", authRoutes);
app.use("/", donorRoutes);
app.use("/", patientRoutes);
app.use("/", bankRoutes);

// Blood Camp APIs
app.use("/api/camps", campRoutes);

// Blood Request APIs
app.use("/api/requests", requestRoutes);

// ===============================
// Health Check
// ===============================
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "RaktMitra API running ✅",
  });
});

// ===============================
// MongoDB Connection + Server
// ===============================
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const ensureAdminExists = async () => {
  const existingAdmin = await User.findOne({ email: "admin@raktmitra.com" });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("Admin@1234", 10);
    await User.create({
      name: "RaktMitra Admin",
      email: "admin@raktmitra.com",
      password: hashedPassword,
      phone: "9999999999",
      bloodGroup: "O+",
      city: "Bhopal",
      state: "Madhya Pradesh",
      age: 30,
      gender: "Other",
      role: "ADMIN",
      isAvailable: false,
      isEmailVerified: true,
    });
    console.log("✅ Predefined Admin user created (admin@raktmitra.com)");
  }
};

const PORT = process.env.PORT || 8080;

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB connected");
    await ensureAdminExists();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });