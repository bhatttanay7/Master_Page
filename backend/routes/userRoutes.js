
const express = require("express");
const multer = require("multer");
const router = express.Router();
const parseUserFormData = multer().none();

const {
  getUsers,
  getUser,
  addUser,
  editUser,
  removeUser,
} = require("../controllers/userController");

router.get("/", getUsers);
router.get("/:id", getUser);
router.post("/", parseUserFormData, addUser);
router.put("/:id", parseUserFormData, editUser);
router.delete("/:id", removeUser);

module.exports = router;
