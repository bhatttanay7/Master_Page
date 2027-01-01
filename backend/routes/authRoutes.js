const express = require("express");
const { signAuthToken } = require("../config/jwt");

const router = express.Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminUsername || !adminPassword) {
    return res.status(500).json({ message: "Admin credentials are not configured." });
  }

  if (username !== adminUsername || password !== adminPassword) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  const token = signAuthToken({ username: adminUsername, role: "admin" });
  return res.json({ token, expiresIn: "12h" });
});

module.exports = router;
