const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/requireAdmin");
const Table = require("../models/Table");

// Admin – créer une table
router.post("/", authMiddleware, requireAdmin, async (req, res) => {
  try {
    const table = await Table.create(req.body);
    res.status(201).json(table);
  } catch (err) {
    res.status(400).json({ message: "Erreur création table", error: err.message });
  }
});

// Public – voir toutes les tables
router.get("/", async (_, res) => {
  const tables = await Table.find();
  res.json(tables);
});

// Public – voir une table spécifique
router.get("/:id", async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return res.status(404).json({ message: "Table non trouvée" });
    res.json(table);
  } catch {
    res.status(400).json({ message: "Erreur récupération table" });
  }
});

// Admin – modifier une table
router.put("/:id", authMiddleware, requireAdmin, async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(table);
  } catch {
    res.status(400).json({ message: "Erreur mise à jour table" });
  }
});

// Admin – supprimer une table
router.delete("/:id", authMiddleware, requireAdmin, async (req, res) => {
  try {
    await Table.findByIdAndDelete(req.params.id);
    res.json({ message: "Table supprimée" });
  } catch {
    res.status(400).json({ message: "Erreur suppression table" });
  }
});

module.exports = router;
