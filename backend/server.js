
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

require("./config/db");

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 characters.");
}

const userRoutes = require("./routes/userRoutes");
const menuRoutes = require("./routes/menuRoutes");
const themeRoutes = require("./routes/themeRoutes");
const contentRoutes = require("./routes/contentRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);

// User CRUD routes
app.use("/api/users", userRoutes);
app.use("/api/menus", menuRoutes);
app.use("/api/themes", themeRoutes);
app.use("/api/content", contentRoutes);

const frontendDist = path.join(__dirname, "..", "frontend", "dist");
app.use(express.static(frontendDist));
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path === "/api" || req.path.startsWith("/api/")) {
    return next();
  }

  return res.sendFile(path.join(frontendDist, "index.html"));
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
