const MenuItem = require("../models/MenuItem");

exports.createMenuItem = async (req, res) => {
  try {
    const data = req.body;
    if (req.file) {
      data.image = `/uploads/${req.file.filename}`;
    }
    const item = await MenuItem.create(data);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: "Erreur création plat", error: err.message });
  }
};

exports.getMenu = async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ categorie: 1, nom: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: "Erreur récupération menu" });
  }
};

exports.getMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Plat non trouvé" });
    res.json(item);
  } catch {
    res.status(400).json({ message: "ID invalide" });
  }
};

exports.updateMenuItem = async (req, res) => {
  try {
    const data = req.body;
    if (req.file) {
      data.image = `/uploads/${req.file.filename}`;
    }
    const item = await MenuItem.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!item) return res.status(404).json({ message: "Plat non trouvé" });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: "Erreur mise à jour plat" });
  }
};

exports.deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Plat non trouvé" });
    res.json({ message: "Plat supprimé" });
  } catch {
    res.status(400).json({ message: "Erreur suppression plat" });
  }
};
