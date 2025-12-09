require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Import des routes
const menuRoutes = require("./routes/menu.routes");
const eventRoutes = require("./routes/event.routes");
const tableRoutes = require("./routes/table.routes");
const reservationRoutes = require("./routes/reservation.routes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Connexion MongoDB
connectDB();

// Routes principales
app.use("/menu", menuRoutes);
app.use("/events", eventRoutes);
app.use("/tables", tableRoutes);
app.use("/reservations", reservationRoutes);

// Route de test
app.get("/", (req, res) => {
  res.json({
    service: "Restaurant-Service",
    status: "OK",
    message: "Microservice restaurant opérationnel 🚀",
  });
});

// Démarrage du serveur
const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`🔥 Restaurant-Service lancé sur http://localhost:${PORT}`);
});
