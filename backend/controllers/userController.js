
const User = require("../models/userModel");

// GET /api/users
const getUsers = async (req, res) => {
  try {
    const users = await User.getAllUsers();
    res.status(200).json(users);
  } catch (err) {
    console.error("Get users error:", err.message);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

// GET /api/users/:id
const getUser = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const user = await User.getUserById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (err) {
    console.error("Get user error:", err.message);
    res.status(500).json({ message: "Failed to fetch user" });
  }
};

// POST /api/users
const addUser = async (req, res) => {
  try {
    const { username, email, is_active } = req.body || {};

    if (
      typeof username !== "string" ||
      !username.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: "Username and email are required",
      });
    }

    if (
      is_active !== undefined &&
      ![0, 1, false, true, "0", "1"].includes(is_active)
    ) {
      return res.status(400).json({
        message: "is_active must be 1 or 0",
      });
    }

    const active = is_active === undefined ? 1 : Number(is_active);

    const id = await User.createUser(
      username.trim(),
      email.trim(),
      active
    );

    res.status(201).json({
      message: "User created successfully",
      id,
    });
  } catch (err) {
    console.error("Create user error:", err.message);

    if (err.code === "23505") {
      return res.status(409).json({
        message: "This user already exists",
      });
    }

    res.status(500).json({ message: "Failed to create user" });
  }
};

// PUT /api/users/:id
const editUser = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { username, email, is_active } = req.body || {};

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (
      typeof username !== "string" ||
      !username.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: "Username and email are required",
      });
    }

    if (
      ![0, 1, false, true, "0", "1"].includes(is_active)
    ) {
      return res.status(400).json({
        message: "is_active must be 1 or 0",
      });
    }

    const existingUser = await User.getUserById(id);

    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    await User.updateUser(
      id,
      username.trim(),
      email.trim(),
      Number(is_active)
    );

    res.status(200).json({
      message: "User updated successfully",
    });
  } catch (err) {
    console.error("Update user error:", err.message);

    if (err.code === "23505") {
      return res.status(409).json({
        message: "This user already exists",
      });
    }

    res.status(500).json({ message: "Failed to update user" });
  }
};

// DELETE /api/users/:id
const removeUser = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const existingUser = await User.getUserById(id);

    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    await User.deleteUser(id);

    res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (err) {
    console.error("Delete user error:", err.message);
    res.status(500).json({ message: "Failed to delete user" });
  }
};

module.exports = {
  getUsers,
  getUser,
  addUser,
  editUser,
  removeUser,
};
