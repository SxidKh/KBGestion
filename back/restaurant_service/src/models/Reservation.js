const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: "Table", default: null },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", default: null },

    type: { type: String, enum: ["table", "event", "pickup"], required: true },

    // Pour réservation de table / event
    date: { type: String },
    heureDebut: { type: String },
    heureFin: { type: String },
    nombrePersonnes: { type: Number },

    // Pour pickup
    datePickup: { type: String },
    heurePickup: { type: String },

    // Commande
    itemsCommandes: [
      {
        itemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
        quantite: Number,
      },
    ],

    statut: {
      type: String,
      enum: ["attente", "confirmee", "terminee", "annulee"],
      default: "attente",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reservation", reservationSchema);
