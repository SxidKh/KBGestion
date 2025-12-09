const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/requireAdmin");
const upload = require("../middleware/upload");
const {
  createMenuItem,
  getMenu,
  getMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require("../controllers/menu.controller");

// Public – voir le menu
router.get("/", getMenu);
router.get("/:id", getMenuItem);

// Admin – CRUD
router.post("/", authMiddleware, requireAdmin, upload.single("image"), createMenuItem);
router.put("/:id", authMiddleware, requireAdmin, upload.single("image"), updateMenuItem);
router.delete("/:id", authMiddleware, requireAdmin, deleteMenuItem);

module.exports = router;
