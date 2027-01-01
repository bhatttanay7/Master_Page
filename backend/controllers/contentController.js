const Content = require("../models/contentModel");

const pageKeys = ["users", "menus", "themes", "content"];

const normalizeContent = (body) => {
  const { page_key, title, eyebrow, description, is_active } = body;
  if (
    !pageKeys.includes(page_key) ||
    typeof title !== "string" || !title.trim() ||
    typeof eyebrow !== "string" || !eyebrow.trim() ||
    typeof description !== "string" || !description.trim() ||
    ![0, 1, false, true].includes(is_active)
  ) return null;

  return {
    page_key,
    title: title.trim(),
    eyebrow: eyebrow.trim(),
    description: description.trim(),
    is_active: Number(is_active),
  };
};

const getContent = async (req, res) => {
  try {
    res.json(await Content.getAllContent());
  } catch (error) {
    console.error("Get page content error:", error.message);
    res.status(500).json({ message: "Failed to fetch page content" });
  }
};

const createContent = async (req, res) => {
  const content = normalizeContent(req.body);
  if (!content) return res.status(400).json({ message: "Enter a valid page, title, eyebrow, description, and status" });
  try {
    const id = await Content.createContent(content);
    res.status(201).json({ id, message: "Page content created" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Content already exists for this page" });
    console.error("Create page content error:", error.message);
    res.status(500).json({ message: "Failed to create page content" });
  }
};

const updateContent = async (req, res) => {
  const id = Number(req.params.id);
  const content = normalizeContent(req.body);
  if (!Number.isInteger(id) || id < 1 || !content) return res.status(400).json({ message: "Invalid page content" });
  try {
    const updated = await Content.updateContent(id, content);
    if (!updated) return res.status(404).json({ message: "Page content not found" });
    res.json({ message: "Page content updated" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Content already exists for this page" });
    console.error("Update page content error:", error.message);
    res.status(500).json({ message: "Failed to update page content" });
  }
};

const deleteContent = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ message: "Invalid content ID" });
  try {
    const deleted = await Content.deleteContent(id);
    if (!deleted) return res.status(404).json({ message: "Page content not found" });
    res.json({ message: "Page content deleted" });
  } catch (error) {
    console.error("Delete page content error:", error.message);
    res.status(500).json({ message: "Failed to delete page content" });
  }
};

module.exports = { getContent, createContent, updateContent, deleteContent };