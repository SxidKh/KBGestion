const Table = require("../models/Table");

exports.createTable = async (req, res) => {
  try {
    const table = await Table.create(req.body);
    res.status(201).json(table);
  } catch (err) {
    res.status(400).json({ message: "Erreur création table", error: err.message });
  }
};

exports.getTables = async (req, res) => {
  try {
    const tables = await Table.find().sort({ numero: 1 });
    res.json(tables);
  } catch {
    res.status(500).json({ message: "Erreur récupération tables" });
  }
};

exports.updateTable = async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!table) return res.status(404).json({ message: "Table non trouvée" });
    res.json(table);
  } catch {
    res.status(400).json({ message: "Erreur mise à jour table" });
  }
};

exports.deleteTable = async (req, res) => {
  try {
    await Table.findByIdAndDelete(req.params.id);
    res.json({ message: "Table supprimée" });
  } catch {
    res.status(400).json({ message: "Erreur suppression table" });
  }
};
