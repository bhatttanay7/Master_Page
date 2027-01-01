const express = require("express");
const { getThemes, createTheme, updateTheme, deleteTheme } = require("../controllers/themeController");

const router = express.Router();
router.get("/", getThemes);
router.post("/", createTheme);
router.put("/:id", updateTheme);
router.delete("/:id", deleteTheme);

module.exports = router;