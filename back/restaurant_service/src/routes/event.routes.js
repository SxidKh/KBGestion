const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/requireAdmin");
const upload = require("../middleware/upload");
const {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
} = require("../controllers/event.controller");

// Public – voir les événements
router.get("/", getEvents);
router.get("/:id", getEvent);

// Admin – CRUD
router.post("/", authMiddleware, requireAdmin, upload.single("image"), createEvent);
router.put("/:id", authMiddleware, requireAdmin, upload.single("image"), updateEvent);
router.delete("/:id", authMiddleware, requireAdmin, deleteEvent);

module.exports = router;
