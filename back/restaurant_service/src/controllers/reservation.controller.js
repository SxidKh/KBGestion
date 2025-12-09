const Reservation = require("../models/Reservation");

// Convertir "18:30" → minutes
const heureToMinutes = (h) => {
  if (!h) return null;
  const [hh, mm] = h.split(":").map(Number);
  return hh * 60 + mm;
};

// 🟢 CRÉATION RÉSERVATION
const createReservation = async (req, res) => {
  try {
    const data = {
      userId: req.user.id,
      type: req.body.type,
      itemsCommandes: req.body.itemsCommandes || [],
    };

    // ============================
    // TYPE: TABLE
    // ============================
    if (req.body.type === "table") {
      data.tableId = req.body.tableId;
      data.date = req.body.date;
      data.heureDebut = req.body.heureDebut;
      data.heureFin = req.body.heureFin;
      data.nombrePersonnes = req.body.nombrePersonnes;
    }

    // ============================
    // TYPE: EVENT
    // ============================
    if (req.body.type === "event") {
      data.eventId = req.body.eventId;
      data.date = req.body.date;
      data.heureDebut = req.body.heureDebut;
      data.heureFin = req.body.heureFin;
      data.nombrePersonnes = req.body.nombrePersonnes;

      // option : réserver une table DANS l’événement
      if (req.body.tableId) {
        data.tableId = req.body.tableId;
      }
    }

    // ============================
    // TYPE: PICKUP
    // ============================
    if (req.body.type === "pickup") {
      data.datePickup = req.body.datePickup;
      data.heurePickup = req.body.heurePickup;
    }

    // ============================
    // VALIDATION HEURE
    // ============================
    if (data.tableId) {
      if (!data.heureDebut || !data.heureFin) {
        return res.status(400).json({
          message:
            "heureDebut et heureFin sont obligatoires pour les réservations de tables.",
        });
      }

      const start = heureToMinutes(data.heureDebut);
      const end = heureToMinutes(data.heureFin);

      if (!start || !end || end <= start) {
        return res.status(400).json({
          message: "L'heure de fin doit être après l'heure de début.",
        });
      }
    }

    // ============================
    // 🔥 ANTI-CHEVAUCHEMENT TABLE
    // ============================
    if (data.tableId) {
      const existing = await Reservation.find({
        tableId: data.tableId,
        date: data.date,
        statut: { $ne: "annulee" },
      });

      const newStart = heureToMinutes(data.heureDebut);
      const newEnd = heureToMinutes(data.heureFin);

      const hasConflict = existing.some((r) => {
        const rStart = heureToMinutes(r.heureDebut);
        const rEnd = heureToMinutes(r.heureFin);

        return newStart < rEnd && newEnd > rStart; // chevauchement réel
      });

      if (hasConflict) {
        return res.status(400).json({
          message:
            "Cette table est déjà réservée dans cette plage horaire, même dans un événement.",
        });
      }
    }

    // ============================
    // CRÉATION FINALE
    // ============================
    const reservation = await Reservation.create(data);
    res.status(201).json(reservation);
  } catch (err) {
    res.status(400).json({
      message: "Erreur création réservation",
      error: err.message,
    });
  }
};

// 🟡 MES RÉSERVATIONS
const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ userId: req.user.id })
      .populate("tableId")
      .populate("eventId")
      .populate("itemsCommandes.itemId")
      .sort({ createdAt: -1 });

    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: "Erreur récupération réservations" });
  }
};

// 🔵 TOUTES LES RÉSERVATIONS (admin)
const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate("tableId")
      .populate("eventId")
      .populate("itemsCommandes.itemId")
      .sort({ createdAt: -1 });

    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: "Erreur récupération réservations" });
  }
};

// 🔴 STATUT RÉSERVATION
const updateReservationStatus = async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { statut: req.body.statut },
      { new: true }
    );

    if (!reservation)
      return res.status(404).json({ message: "Réservation non trouvée" });

    res.json(reservation);
  } catch (err) {
    res.status(400).json({ message: "Erreur mise à jour statut" });
  }
};

// ⚫ ANNULER MA RÉSERVATION
const cancelMyReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { statut: "annulee" },
      { new: true }
    );

    if (!reservation)
      return res.status(404).json({ message: "Réservation non trouvée" });

    res.json(reservation);
  } catch (err) {
    res.status(400).json({ message: "Erreur annulation réservation" });
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  getAllReservations,
  updateReservationStatus,
  cancelMyReservation,
};
