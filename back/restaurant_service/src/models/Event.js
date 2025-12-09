const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    titre: { type: String, required: true, trim: true },
    description: { type: String, default: "" },

    // Date + heure
    dateDebut: { type: Date, required: true },
    dateFin: { type: Date, required: true },

    placesMax: { type: Number, default: 0 },
    prixParPersonne: { type: Number, default: 0 },
    image: { type: String, default: "" },
    actif: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
