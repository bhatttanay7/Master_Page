const Theme = require("../models/themeModel");

const hexColor = /^#[0-9a-fA-F]{6}$/;

const normalizeTheme = (body) => {
  const { name, primary_color, accent_color, surface_color, text_color, is_active } = body;
  if (
    typeof name !== "string" || !name.trim() ||
    ![primary_color, accent_color, surface_color, text_color].every((color) => typeof color === "string" && hexColor.test(color)) ||
    ![0, 1, false, true].includes(is_active)
  ) return null;

  return {
    name: name.trim(),
    primary_color,
    accent_color,
    surface_color,
    text_color,
    is_active: Number(is_active),
  };
};

const getThemes = async (req, res) => {
  try {
    res.json(await Theme.getAllThemes());
  } catch (error) {
    console.error("Get themes error:", error.message);
    res.status(500).json({ message: "Failed to fetch themes" });
  }
};

const createTheme = async (req, res) => {
  const theme = normalizeTheme(req.body);
  if (!theme) return res.status(400).json({ message: "Enter a name and valid hex colors" });
  try {
    const id = await Theme.createTheme(theme);
    res.status(201).json({ id, message: "Theme created" });
  } catch (error) {
    console.error("Create theme error:", error.message);
    res.status(500).json({ message: "Failed to create theme" });
  }
};

const updateTheme = async (req, res) => {
  const id = Number(req.params.id);
  const theme = normalizeTheme(req.body);
  if (!Number.isInteger(id) || id < 1 || !theme) return res.status(400).json({ message: "Invalid theme" });
  try {
    const updated = await Theme.updateTheme(id, theme);
    if (!updated) return res.status(404).json({ message: "Theme not found" });
    res.json({ message: "Theme updated" });
  } catch (error) {
    console.error("Update theme error:", error.message);
    res.status(500).json({ message: "Failed to update theme" });
  }
};

const deleteTheme = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid theme ID" });
  try {
    const deleted = await Theme.deleteTheme(id);
    if (!deleted) return res.status(404).json({ message: "Theme not found" });
    res.json({ message: "Theme deleted" });
  } catch (error) {
    console.error("Delete theme error:", error.message);
    res.status(500).json({ message: "Failed to delete theme" });
  }
};

module.exports = { getThemes, createTheme, updateTheme, deleteTheme };