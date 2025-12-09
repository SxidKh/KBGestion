const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    prix: { type: Number, required: true },
    categorie: { type: String, default: "" }, // ex: entrée, plat, dessert
    image: { type: String, default: "" },
    disponible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MenuItem", menuItemSchema);
