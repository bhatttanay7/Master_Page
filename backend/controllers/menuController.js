const Menu = require("../models/menuModel");

const validLocations = ["sidebar", "topbar", "footer"];
const validRoutes = ["users", "menus", "themes", "content"];

const normalizeMenu = (body) => {
  const { label, icon, location, route, sort_order, is_active } = body;
  if (
    typeof label !== "string" || !label.trim() ||
    typeof icon !== "string" || !icon.trim() ||
    !validLocations.includes(location) ||
    !validRoutes.includes(route) ||
    !Number.isInteger(Number(sort_order)) ||
    ![0, 1, false, true].includes(is_active)
  ) return null;

  return {
    label: label.trim(),
    icon: icon.trim(),
    location,
    route,
    sort_order: Number(sort_order),
    is_active: Number(is_active),
  };
};

const getMenus = async (req, res) => {
  try {
    res.json(await Menu.getAllMenus());
  } catch (error) {
    console.error("Get menus error:", error.message);
    res.status(500).json({ message: "Failed to fetch menus" });
  }
};

const createMenu = async (req, res) => {
  const menu = normalizeMenu(req.body);
  if (!menu) return res.status(400).json({ message: "Enter a label, Lucide icon name, valid location, route, order, and status" });
  try {
    const id = await Menu.createMenu(menu);
    res.status(201).json({ id, message: "Menu item created" });
  } catch (error) {
    console.error("Create menu error:", error.message);
    res.status(500).json({ message: "Failed to create menu item" });
  }
};

const updateMenu = async (req, res) => {
  const id = Number(req.params.id);
  const menu = normalizeMenu(req.body);
  if (!Number.isInteger(id) || id < 1 || !menu) return res.status(400).json({ message: "Invalid menu item" });
  try {
    const updated = await Menu.updateMenu(id, menu);
    if (!updated) return res.status(404).json({ message: "Menu item not found" });
    res.json({ message: "Menu item updated" });
  } catch (error) {
    console.error("Update menu error:", error.message);
    res.status(500).json({ message: "Failed to update menu item" });
  }
};

const deleteMenu = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid menu ID" });
  try {
    const deleted = await Menu.deleteMenu(id);
    if (!deleted) return res.status(404).json({ message: "Menu item not found" });
    res.json({ message: "Menu item deleted" });
  } catch (error) {
    console.error("Delete menu error:", error.message);
    res.status(500).json({ message: "Failed to delete menu item" });
  }
};

module.exports = { getMenus, createMenu, updateMenu, deleteMenu };