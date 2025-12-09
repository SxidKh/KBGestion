require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const path = require("path");



// Initialisation express
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Connexion MongoDB
connectDB();

// Routes
// Routes
app.use("/", require("./routes/auth.routes"));
app.get("/test", (req, res) => {
  res.json({ message: "Auth-Service répond ✔" });
});
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));
// Route de test
app.get("/", (req, res) => {
  res.send("🚀 Auth-Service fonctionne");
});

// Lancement du serveur
const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`🔥 Auth-Service lancé sur http://localhost:${PORT}`)
);
