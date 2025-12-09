const Event = require("../models/Event");

exports.createEvent = async (req, res) => {
  try {
    const data = req.body;
    if (req.file) {
      data.image = `/uploads/${req.file.filename}`;
    }
    const event = await Event.create(data);
    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ message: "Erreur création événement", error: err.message });
  }
};

exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ dateDebut: 1 });
    res.json(events);
  } catch {
    res.status(500).json({ message: "Erreur récupération événements" });
  }
};

exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Événement non trouvé" });
    res.json(event);
  } catch {
    res.status(400).json({ message: "ID invalide" });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const data = req.body;
    if (req.file) {
      data.image = `/uploads/${req.file.filename}`;
    }
    const event = await Event.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!event) return res.status(404).json({ message: "Événement non trouvé" });
    res.json(event);
  } catch {
    res.status(400).json({ message: "Erreur mise à jour événement" });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Événement non trouvé" });
    res.json({ message: "Événement supprimé" });
  } catch {
    res.status(400).json({ message: "Erreur suppression événement" });
  }
};
