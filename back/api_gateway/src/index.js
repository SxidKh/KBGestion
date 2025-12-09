require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");
const authMiddleware = require("./middleware/authMiddleware");

const app = express();

const PORT = process.env.PORT || 5000;

// CORS: on autorise seulement ton front
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Pour lire le JSON dans les requêtes - DESACTIVÉ pour éviter conflit avec proxy
// app.use(express.json());

/**
 * ============================
 *   ROUTE DE HEALTH CHECK
 * ============================
 */
app.get("/", (req, res) => {
  res.json({ message: "🚀 API Gateway KBGestion fonctionne" });
});

/**
 * ============================
 *   AUTH SERVICE (PUBLIC)
 *   /auth -> http://localhost:3001
 * ============================
 *
 * /auth/register
 * /auth/login
 * /auth/me
 * etc.
 */
app.use("/auth", (req, res, next) => {
  console.log(`Gateway received /auth request: ${req.method} ${req.url}`);
  // console.log("Body:", req.body); // Body won't be parsed here anymore
  next();
});

app.use(
  "/auth",
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE_URL,
    changeOrigin: true,
  })
);

app.use(
  "/auth/uploads",
  createProxyMiddleware({
    target: process.env.AUTH_SERVICE_URL,
    changeOrigin: true,

  })
);





/**
 * ============================
 *   RESTAURANT SERVICE (PROTÉGÉ)
 *   /restaurant -> http://localhost:3002
 * ============================
 *
 * /restaurant/menu
 * /restaurant/events
 * /restaurant/reservations
 */
app.use(
  "/restaurant",
  createProxyMiddleware({
    target: process.env.RESTAURANT_SERVICE_URL,
    changeOrigin: true,

  })
);


/**
 * ============================
 *   CHATBOT SERVICE (PROTÉGÉ)
 *   /chatbot -> http://localhost:3003
 * ============================
 *
 * /chatbot/ask
 * /chatbot/order
 */


/**
 * ============================
 *   CHATBOT SERVICE (PROTÉGÉ)
 *   /chatbot -> http://localhost:3003
 * ============================
 *
 * /chatbot/ask
 * /chatbot/order
 */
app.use(
  "/chatbot",
  authMiddleware,
  createProxyMiddleware({
    target: process.env.CHATBOT_SERVICE_URL,
    changeOrigin: true,
  })
);

// Gestion d'erreur globale (optionnel mais PRO)
app.use((err, req, res, next) => {
  console.error("Erreur dans API Gateway:", err);
  res.status(500).json({ message: "Erreur interne du Gateway" });
});

// Lancement du serveur
app.listen(PORT, () => {
  console.log(`🌐 API Gateway lancé sur http://localhost:${PORT}`);
});
