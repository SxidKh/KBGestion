const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
  {
    numero: { type: Number, required: true, unique: true },
    capacite: { type: Number, required: true },
    description: { type: String, default: "" }, // ex: "Près de la fenêtre"
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Table", tableSchema);
