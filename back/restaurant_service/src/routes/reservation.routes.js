const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const requireAdmin = require("../middleware/requireAdmin");
const {
  createReservation,
  getMyReservations,
  getAllReservations,
  updateReservationStatus,
  cancelMyReservation,
} = require("../controllers/reservation.controller");

// Toutes les routes nécessitent d’être connecté
router.use(authMiddleware);

// CRÉER une réservation (table / event / pickup)
router.post("/", createReservation);

// Voir MES réservations (user connecté)
router.get("/me", getMyReservations);

// ADMIN – voir toutes les réservations
router.get("/", requireAdmin, getAllReservations);

// ADMIN – changer le statut d’une réservation
router.put("/:id/status", requireAdmin, updateReservationStatus);

// USER – annuler sa propre réservation
router.put("/:id/cancel", cancelMyReservation);

module.exports = router;
